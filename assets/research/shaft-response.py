# Data Center Grid Integration · How much does the shaft amplify?
# Illustrative equal-inertia, two-mass mode with equal and opposite harmonic torques. The forcing amplitude is 0.02 pu on the shaft torque base. Equivalent inertia H is 1.5 s. The two-pole generator runs at 3,600 rpm. Only the relative mode is retained. Generator speed deviation is half the relative speed. The battery tracks the disturbance with unity steady gain and a first-order lag, without saturation. This steady periodic response cannot predict damage or establish safe operation.
from math import pi, sqrt

def solve(case):
    # Equivalent relative motion with a fixed 0.02 pu modal input.
    w = 2*pi*case["tone"]
    wn = 2*pi*case["natural"]
    z = case["damping"]/100
    x = w * case["response"]/1000
    residual = x/sqrt(1+x*x) if case["buffer"] else 1.0
    ratio = w/wn
    gain = 1/sqrt((1-ratio**2)**2 + (2*z*ratio)**2)
    torque = 0.02 * residual * gain
    # Elastic torque = (2 H_eq wn^2) times integrated relative speed in pu.
    relative_speed = torque*w/(2*1.5*wn**2)
    return {"residual_pct":100*residual, "gain":gain,
            "shaft_torque_pu":torque, "generator_rpm_peak":3600*relative_speed/2}

case = {
    "tone": 20,
    "natural": 20,
    "damping": 3,
    "response": 10,
    "buffer": 1
}
result = solve(case)
if __name__ == "__main__":
    for quantity, value in result.items():
        print(quantity, round(value, 7))
