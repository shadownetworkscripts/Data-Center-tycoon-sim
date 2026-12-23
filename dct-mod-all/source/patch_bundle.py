import hashlib,pathlib,sys
src=pathlib.Path(sys.argv[1]); dst=pathlib.Path(sys.argv[2]); payload=pathlib.Path(__file__).with_name("modmenu.js").read_text()
js=src.read_text(encoding="utf-8")
EXPECT_MD5="642f265160b9a93d9465572b43acee03"
got=hashlib.md5(js.encode()).hexdigest()
assert got==EXPECT_MD5,f"bundle md5 {got} != {EXPECT_MD5}: different build, re-measure W and fr names"
for a in(",W=cX(),","function cX(","async function fr(e=!1){"): assert js.count(a)==1,f"anchor missing/duplicated: {a}"
assert "DCT-MOD" not in js
dst.write_text(js.rstrip("\n")+payload,encoding="utf-8")
print("patched",dst,len(js),"->",dst.stat().st_size)
