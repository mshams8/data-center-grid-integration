"""Edge regressions for the benchmark's sample-aligned timer and positive voltage domain."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

import numpy as np
from scipy.io import loadmat
from compare import ROOT, references
from extended import observed_port


def main():
    c = json.loads((ROOT / "case.json").read_text())
    exe = os.environ.get("OCTAVE_CLI") or shutil.which("octave-cli") or shutil.which("octave")
    if not exe:
        raise RuntimeError("Set OCTAVE_CLI to GNU Octave.")
    def octave(settings, output, expect_error=False):
        config = output / "edge.json"
        config.write_text(json.dumps(settings))
        def quote(p):
            return str(p).replace(chr(92),"/").replace("'","''")
        result = subprocess.run([exe, "--quiet", "--no-gui", "--eval",
            f"addpath('{quote(ROOT)}');emt_port('{quote(config)}','{quote(output)}');"],
            text=True, capture_output=True, timeout=120)
        if expect_error:
            assert result.returncode and "strictly positive" in result.stderr
        else:
            result.check_returncode()
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        for duration, expected in ((.049,1.),(.050,.5),(.051,.5)):
            cfg = dict(c, clear_s=c["start_s"]+duration,
                       scenarios=[{"id":"deep","voltage":.4},{"id":"threshold","voltage":.5}])
            octave(cfg, folder)
            for step in c["steps_us"]:
                for event in cfg["scenarios"]:
                    _,_,fraction,_,_ = references(cfg, event["voltage"], step)
                    saved = loadmat(folder / f'{event["id"]}-{step}us.mat',squeeze_me=True)
                    np.testing.assert_allclose(saved["fraction"], fraction, atol=1e-12)
                    np.testing.assert_allclose(np.min(fraction),expected if event["id"]=="deep" else 1.)
        for voltage in (0.,-.1):
            try:
                references(c,voltage,50)
            except ValueError as err:
                assert "strictly positive" in str(err)
            else:
                raise AssertionError("Nonpositive voltage accepted")
            octave(dict(c,scenarios=[{"id":"invalid","voltage":voltage}]),folder,expect_error=True)
        try:
            observed_port({"v":np.zeros((1,3)),"current":np.ones((1,3)),"aux_mw":0.},c)
        except ValueError as err:
            assert "strictly positive" in str(err)
        else:
            raise AssertionError("Zero-voltage S/V accepted")
    print("Passed: below, exactly at and above dwell; strict voltage threshold; nonpositive-voltage rejection.")


if __name__ == "__main__":
    main()
