"""37. Can two stable controls interact?
Same 4 Hz natural frequency, symmetric coupling and normalized modal responses. With zero coupling the modes are independent. These traces are not measured terminal power."""
import math
def solve(case):
    a, b, k = case['a1'], case['a2'], case['k']
    mean = (a+b)/2
    gap = math.sqrt(((a-b)/2)**2+k*k)
    def trace(d):
        w = math.sqrt((8*math.pi)**2-d*d)
        return [[i/100,math.exp(-d*i/100)*math.cos(w*i/100)] for i in range(401)]
    return {'metrics':{'Slow decay (1/s)':mean-gap,'Fast decay (1/s)':mean+gap,'Critical coupling (1/s)':math.sqrt(a*b),'Slow envelope at 1 s':math.exp(gap-mean)},'series':trace(mean-gap),'other':[trace(a),trace(mean+gap)]}

if __name__ == "__main__":
    print(solve({'a1': 1.0, 'a2': 1.0, 'k': 0.8})["metrics"])
