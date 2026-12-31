import json, os, sys, subprocess, venv, shutil
from pathlib import Path
root = Path(__file__).resolve().parent
env = root / '.venv'
if sys.version_info < (3, 11):
    sys.exit('Gunakan Python 3.11 atau 3.12.')
exe = env / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
if not exe.exists():
    venv.create(env, with_pip=True)
subprocess.run([str(exe), '-m', 'pip', 'install', '-r', str(root / 'requirements.txt')], check=True)
cmd = [str(exe), str(root / 'server.py')]
config = {'mcpServers':{'nawak':{'command':cmd[0], 'args':cmd[1:]}}}
out = root / 'nawak-config.json'
out.write_text(json.dumps(config,indent=2),encoding='utf-8')
print('Konfigurasi siap di',out)
if '--register' in sys.argv:
    agy=shutil.which('agy')
    if not agy:
        sys.exit('agy tidak ditemukan. Gunakan nawak-config.json secara manual.')
    subprocess.run([agy,'mcp','add','nawak','--',*cmd],check=True)
    print('Buka ulang Antigravity, lalu buka http://127.0.0.1:4317/')
