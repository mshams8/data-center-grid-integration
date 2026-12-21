"""38. Does the model predict a second test?
Both tests are synthetic. A second test used to tune the model is no longer independent. Reserve a fresh record for validation."""
import math
def solve(case):
    def ref(t,u):
        return min(7,u)*(1-math.exp(-max(0,t-0.04)/0.2))
    def pred(t,u):
        return min(case['limit_MW'],case['gain']*u)*(1-math.exp(-max(0,t*1000-case['delay_ms'])/case['tau_ms']))
    s, r, errors = [], [], []
    f = h = 0
    for i in range(401):
        t = i/200
        e = pred(t,5)-ref(t,5)
        s.append([t,pred(t,10)])
        r.append([t,ref(t,10)])
        errors.append([t,e])
        f += e*e
        h += (pred(t,10)-ref(t,10))**2
    return {'metrics':{'5 MW RMSE (MW)':math.sqrt(f/401),'10 MW RMSE (MW)':math.sqrt(h/401),'Final signed error (MW)':s[-1][1]-r[-1][1]},'series':s,'other':[r,errors]}

if __name__ == "__main__":
    print(solve({'delay_ms': 80.0, 'gain': 1.0, 'tau_ms': 200.0, 'limit_MW': 10.0})["metrics"])
