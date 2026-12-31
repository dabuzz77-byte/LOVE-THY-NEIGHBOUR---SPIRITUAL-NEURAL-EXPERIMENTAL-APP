"""Check the dependencies using only the runtime delivered in this folder."""
from pathlib import Path
import os
import sys

root = Path(__file__).resolve().parent
if os.name != 'nt' or sys.maxsize <= 2**32:
    raise SystemExit('This package requires 64-bit Windows.')
python = root/'dependencies/python'
jdk = root/'dependencies/java'
if not Path(sys.executable).is_relative_to(python):
    raise SystemExit('Run Install Dependencies.cmd to select the bundled interpreter.')
sys.path[:0] = [str(root/'runtime'), str(root/'vendor-java'), str(root)]
import psutil
import numpy
import cryptography
import PIL
import reportlab
import webview
import jpype
from PySide6 import QtCore
from neural_app.java_components import bridge, close_bridge
bridge()
assert jpype.isJVMStarted()
actual = Path(str(jpype.JClass('java.lang.System').getProperty('java.home')))
assert actual.resolve() == jdk.resolve()
close_bridge()
print('Bundled Python libraries, Qt and Java passed their checks.')
