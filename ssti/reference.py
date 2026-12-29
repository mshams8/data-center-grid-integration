"""Run python reference.py from the extracted folder. Python 3.11+, NumPy, SciPy.
Independent complex-current implementation. Angles are increments from the
loaded shaft equilibrium. Scaled PSCAD outputs are MW and milli-per-unit."""
import numpy as np
from scipy.linalg import eigh
from scipy.integrate import solve_ivp
from pathlib import Path
import sys,csv
S=892.4; W=2*np.pi*60
H=np.array([.092897,.155589,.858670,.884215,.868495,.0342165])
K=np.array([19.303,34.929,52.038,70.858,2.82])
B=-np.diff(np.eye(6),axis=0); L=B.T@np.diag(K)@B
freq,shape=eigh(W*L,np.diag(2*H));freq=np.sqrt(freq[1:])/(2*np.pi)
def screen(xs=.16,mva=300):
    sc_out=S/(xs*abs(.05+1j));sc_in=sc_out+S/(.30*abs(.05+1j))
    return sc_in,sc_out,mva/S*(1-sc_out/sc_in)**2
def case(f,x,p,a,gain):
    g0=300/S; e=1+(.05+1j)*.3*p; h=1+(.05+1j)*x*(g0-p)
    y0=np.zeros(18);y0[12]=p;y0[14]=g0-p
    def drive(t):
        tau=t-1; window=np.sin(np.pi/2*min(1,max(0,5*tau),max(0,5*(2-tau))))**2
        return a/S*window*np.sin(2*np.pi*f*tau)
    def rhs(t,y,report=False):
        u=y[:6];s=y[6:12]
        i=complex(*y[12:14]);j=complex(*y[14:16])
        r=e*np.exp(1j*u[4]);te=(r*i.conjugate()).real-e.real*p
        g=g0+drive(t)+gain*y[17]
        if g<=0:raise ValueError('outside positive conductance envelope')
        v=(i+j)/g
        if report:return [S*g*abs(v)**2-300,1000*s[4],1000*K[3]*(u[3]-u[4]),1000*te]
        tor=-L@u;tor[4]-=te
        di=W*((r*(1+s[4])-v)/.30-(.05+1j)*i)
        dj=W*((h-v)/x-(.05+1j)*j)
        w=2*np.pi*15.8
        d=np.empty(18);d[:6]=W*s;d[6:12]=tor/(2*H)-.6*s
        d[12:]=[di.real,di.imag,dj.real,dj.imag,w*y[17],10*np.pi*(s[4]-y[17])-w*y[16]]
        return d
    assert np.max(abs(rhs(0,y0)))<1e-9
    return rhs,y0
def linear(params):
    fun,y=case(*params)
    a=np.stack([(fun(0,y+d)-fun(0,y-d))/2e-6 for d in np.eye(18)*1e-6],axis=1)
    lam=np.linalg.eigvals(a)
    # Terminal torque / imposed generator speed. Integrate speed to angle.
    # Keep only the two branches and the sensor states when prescribing motion.
    w=2j*np.pi*15.8
    v=np.zeros(18,complex);v[10]=1;v[4]=W/w
    v[12:]=np.linalg.solve(w*np.eye(6)-a[12:,12:],a[12:,:12]@v[:12])
    de=(-2*H[4]*(a[10]@v+.6)-(L@v[:6])[4]).real
    return sorted([(z.imag/2/np.pi,z.real) for z in lam if z.imag>0]),de
def simulate(params):
    fun,y=case(*params);t=np.arange(7001)*.001
    sol=solve_ivp(fun,(0,7),y,t_eval=t,method='Radau',rtol=2e-8,atol=2e-11,max_step=.0025)
    assert sol.success
    return np.column_stack([t,[fun(ti,yi,True) for ti,yi in zip(t,sol.y.T)]])
if __name__=='__main__':
    print('Free shaft Hz',freq)
    for x in [.16,.32]:print('Fault MVA in/out and proxy',screen(x))
    with open(Path(__file__).with_name('cases.csv')) as f:
        for key,*params in list(csv.reader(f))[1:]:
            inp=list(map(float,params));m,de=linear(inp)
            from modes import identify
            print(key,'first torsional mode (Hz, 1/s)',identify(inp)[:2],'De',de)
            if key in sys.argv[1:]:
                data=simulate(inp)
                np.savetxt('replay-'+key+'.csv',data,delimiter=',',header='s,load_dMW,gen_mpu,LPB_G_mpu,Te_mpu',comments='')
