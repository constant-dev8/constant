"""Собирает единый index.html из исходников в этой папке.
Запуск: python src/build.py   (Python 3, без зависимостей)
Результат: prototype/index.html и app/dist/index.html
"""
import base64, os
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
read = lambda n: open(os.path.join(here, n), encoding="utf-8").read()

base, script = read("src_base.html"), read("v5_script.js")
eng, dic = read("i18n_engine.js"), read("i18n_dict.js")
script = script.replace("//@@I18N@@", eng.replace("/*DICT*/", dic))
out = base.replace("@@SCRIPT@@", script)
for n in ["Light", "Regular", "Medium", "SemiBold"]:
    with open(os.path.join(here, "fonts", f"fira-{n}.woff"), "rb") as f:
        out = out.replace(f"@@{n}@@", base64.b64encode(f.read()).decode())
for p in ("prototype/index.html", "app/dist/index.html"):
    os.makedirs(os.path.join(root, os.path.dirname(p)), exist_ok=True)
    with open(os.path.join(root, p), "w", encoding="utf-8") as f:
        f.write(out)
        print("built:", len(out), "bytes")
