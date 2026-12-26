"""Five reduced classroom models. Inputs in physical units unless labelled pu.
Run as a script to print key samples, or call sample(lab, t, a, b, c).
Time t is in milliseconds except in Lab 44, which uses seconds.
"""
from math import sin, cos, exp, sqrt, pi
defaults={41:(.4,400,400),42:(.5,200,1.2),43:(.6,300,50),44:(240,20,20),45:(.55,250,1.2)}

def clamp(x): return max(0,min(1,x))

def sample(lab,t,a,b,c):
    if lab==44:
        # b MW is the power at the AC meter. c is the initial SOC in percent.
        # 10 MWh store, 10% floor, 90% efficiency each way. Charge at 10 MW.
        available=(c-10)*.1
        used=min(available,b*max(0,min(t,a))/3240)
        recovered=min(used,10*max(0,t-a)/4000)
        power=b if 0<=t<a and b*t/3240<available else (-10 if t>=a and recovered<used else 0)
        return [100-power,100,c-10*(used-recovered),power,available-used+recovered]
    v=a if 0<=t<b else 1
    if lab==41:
        # Lab 28 teaching rules. Ceiling applies to the online fraction.
        cease=a<.5 and b>=50 and t>=50
        def share(wait):return .5+.5*clamp((t-b-wait)/400) if cease else 1
        delay=c if a<.5 and b>=300 else 100
        i=min(1.2,1/v)
        def power(f):return 80*v*i*f+20*v*v
        return [power(share(100)),power(share(delay)),v,100*share(100),100*share(delay)]
    if lab==42:
        # 80 MVA UPF rectifier, ideal DC bus and unlimited battery, 20 MW fixed cooling.
        rect=min(80,80*v*c)
        deficit=80-min(80,80*a*c)
        dc=sqrt(1000000-2000*deficit*max(0,min(2,b,t)))
        return [rect+20,80,v,rect,(80-rect if t>=2 else 0),dc,80-rect if 0<=t<2 else 0]
    if lab==43:
        # Nominal rating c MVAr. Constant B versus fixed maximum current.
        return [c*v*v,c*v,v,100*v,100]
    if lab==45:
        # Fixed phasor for the unlimited request only. After clipping, use the limited current.
        # Two limiting policies at the same source operating point.
        x=.25
        ip=.8
        iq=(sqrt(1-(x*ip)**2)-v)/x
        req=sqrt(ip**2+iq**2)
        scale=min(1,c/req)
        q=max(-c,min(c,iq))
        left=sqrt(max(0,c*c-q*q))
        def offset(p):
            return 3*(ip-p)*(1-exp(-max(0,min(t,b))/100))*exp(-max(0,t-b)/100)
        p1=v*ip*scale
        p2=v*min(ip,left)
        pd=sample(45,b-1e-6,a,b,c) if t>=b else [100*p1,100*p2]
        return [100*p1,100*p2,req,iq*scale,q,offset(pd[0]/100),offset(pd[1]/100)]
    raise ValueError(lab)


# Lab 45. Inputs in order: Bus voltage (pu), Dip duration (ms), Current limit (pu).
# Output columns: Scale both · MW, Q first · MW, Requested · pu, Scaled Iq · pu, Priority Iq · pu, Δf command A · Hz, Δf command B · Hz.
def solve(t=100, inputs=(0.55, 250, 1.2)):
    return sample(45, t, *inputs)

if __name__=='__main__':
    print('Time (ms),Scale both · MW,Q first · MW,Requested · pu,Scaled Iq · pu,Priority Iq · pu,Δf command A · Hz,Δf command B · Hz')
    for t in range(-50,1101,5):
        print(t,*solve(t),sep=',')
