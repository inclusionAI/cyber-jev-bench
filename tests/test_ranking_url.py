"""Check the compiled score controls against the query and fragment routers."""

import re
import shutil
import subprocess
import unittest

from scripts import build_site, stage_hub


def function(source, name):
    """Extract a declaration up to its closing brace at the same indentation."""
    match = re.search(rf"^( *)function {name}\(.*?\n\1\}}", source, re.S | re.M)
    if not match:
        raise AssertionError(f"Missing JavaScript function {name}")
    return match.group()


# Simulate a board re-opened from a profile with D3 at 100%. Stub only the
# browser environment and rendering so the test can run without a browser.
SETUP = """
const assert = require('node:assert/strict');
const params = 'lang=zh&modality=vision&size=small&metric=custom&mix=100&weights=0,0,100,0,0,0,0';
const state = {lang:'zh',mode:'vision',metric:'custom'};
const mix = {timer:0,main:100,areas:[0,0,100,0,0,0,0]};
const isProfile = false, custom = ()=>state.metric==='custom', artist = ()=>false;
const skip = ()=>{}, rankAll=skip, metricControls=skip, renderMix=skip, filterAll=skip, renderDuel=skip;
let location = new URL('file:///index.html' + (space?'#ranking?'+params:'?'+params+'#ranking'));
const history = {
  state:{cjb:4},
  replaceState(value, title, target) {
    assert.equal(value,this.state);
    location = new URL(target,location);
  }
};
const memory = new Map();
const options = ()=>space?readRoute(location.hash).opts:location.searchParams;
let active=space?readRoute(location.hash):null, lastPath=location.hash, lastSearch=location.search;
"""

ACTIONS = """
function checkOfficial(){
  const q=options();
  for(const key of ['metric','mix','weights'])assert.equal(q.has(key),false);
  assert.equal(q.get('modality'),'vision');
  assert.equal(q.get('lang'),'zh');
  assert.equal(q.get('size'),'small');
  assert.equal(location.hash.split('?')[0],'#ranking');
}
setMetric('public');
checkOfficial();
setMetric('custom');
assert.equal(options().get('metric'),'custom');
mix.main=75;
mix.areas=[10,10,40,10,10,10,10];
applyMix();
assert.equal(options().get('mix'),'75');
assert.equal(options().get('weights'),mix.areas.join(','));
setMetric('public');
applyMix();
checkOfficial();
"""


SHARE = """
const karpoId='karpo-31b',refId='ref';
const models=ids=>ids.map(id=>({id}));
const DATA={text:{models:models([karpoId,refId,'other'])},
            vision:{models:models([karpoId,'piccolo-27b-vl-1124','one','two'])}};
const getModel=id=>DATA[state.mode].models.find(m=>m.id===id);
state.pairs={text:comparisonPair('text'),vision:comparisonPair('vision')};
restorePair(new URLSearchParams('challenger=two'));
assert.deepEqual(state.pairs.vision,['two',karpoId]);
state.pairs.vision=['two','one'];
syncView('compare');
assert.equal(location.hash.split('?')[0],'#compare');
assert.deepEqual(comparisonPair('vision',options()),['two','one']);
state.pairs.vision.reverse();
syncView('compare');
setMetric('custom');
mix.main=90;
applyMix();
assert.deepEqual(comparisonPair('vision',options()),['one','two']);
assert.equal(options().get('mix'),'90');
state.mode='text';
syncView();
assert.deepEqual(comparisonPair('text',options()),[karpoId,refId]);
state.mode='vision';
syncView();
assert.deepEqual(comparisonPair('vision',options()),['one','two']);
const stale=new URLSearchParams('modelA=other&modelB=other');
assert.deepEqual(comparisonPair('text',stale),['other',refId]);
assert.deepEqual(comparisonPair('vision',stale),[karpoId,'piccolo-27b-vl-1124']);
for(const prefix of ['-', '•', '·', '–', '*', '+', '−', '—']){
 assert.deepEqual(searchTerms(prefix+' Karpo-31B'),['karpo31b']);
}
assert.deepEqual(searchTerms('•  A+B  2.0'),['a+b','20']);
assert.deepEqual(searchTerms('— · -'),[]);
"""

FALLBACKS = """
const elements={frontTitle:{},sizePlot:{},scReference:{classList:{add(){}},removeAttribute(){}}};
const $=id=>elements[id], B=()=>({models:[{sizeB:null}]}), sizeOrder=()=>0;
let layout,landmarks,sizeStops,reference;
const t=(zh,en)=>state.lang==='zh'?zh:en;
const testLabel=()=>'', newTestLabel=()=>'';
for(const lang of ['en','zh']){
 state.lang=lang;
 assert.deepEqual(sizes(),[]);
 assert.deepEqual(sizeStops,[]);
 render();
 assert.ok(elements.sizePlot.innerHTML.includes(lang==='zh'?'披露参数量':'report their size'));
 showCalculation();
 assert.ok(elements.scReference.innerHTML.includes(lang==='zh'?'安全指数':'Security Index'));
 assert.ok(!elements.scReference.innerHTML.includes('href'));
}
"""


# Run the Space router without the embedded renderer, or just the multi-page
# initializer. Change the URL between validation and the first animation frame.
SCROLL = """
const assert = require('node:assert/strict');
const anchors=['results','frontier','compare','domains','scoring','inside'];
function firstScroll(hash, missing=false) {
  const location=new URL('file:///index.html'+hash), frames=[], calls=[];
  const skip=()=>{}, requestAnimationFrame=fn=>frames.push(fn);
  const history={replaceState:skip};
  const window={
    requestAnimationFrame,addEventListener:skip,ResizeObserver:class{},IntersectionObserver:class{},
    scrollTo:({top,behavior})=>calls.push([top,behavior])
  };
  const document={
    body:{dataset:{},replaceChildren:skip},addEventListener:skip,
    querySelector:()=>({content:{cloneNode:skip}}),
    getElementById(id){
      if(missing&&id==='inside')return null;
      return {addEventListener:skip,scrollIntoView:({behavior})=>calls.push([id,behavior])};
    }
  };
  const $=id=>{
    assert.ok(!anchors.includes(id),'Use getElementById directly for URL-derived sections');
    return document.getElementById(id);
  };
  const drawBenchmark=skip, initialSize=skip, refreshSite=skip,
        wireSizeLegend=skip, wireMix=skip, listen=skip, searchHint=skip, wireChart=skip, wireScores=skip;
  // __ENTRY__
  location.hash='#unlisted';
  frames.forEach(fn=>fn());
  return calls;
}
for(const id of anchors){
  const expected=[id,'instant'];
  assert.deepEqual(firstScroll('#'+id),space?[expected,expected]:[expected]);
}
assert.deepEqual(firstScroll('#inside',true),[]);
for(const hash of ['','#unknown','#ranking','#updates','#models/text/karpo-31b.html']){
  assert.deepEqual(firstScroll(hash),space?[[0,'instant'],[0,'instant']]:[]);
}
if(space)assert.deepEqual(firstScroll('#compare?lang=zh'),[['compare','instant'],['compare','instant']]);
"""


@unittest.skipUnless(shutil.which("node"), "Node.js is optional for the UI regression test")
class RankingURLTest(unittest.TestCase):
    def test_initial_section_scroll(self):
        home = function(build_site.text("assets/home.js"), "initHome") + "\ninitHome();"
        for space, entry in ((False, home), (True, build_site.text("space.js"))):
            with self.subTest(space=space):
                js = f"const space={str(space).lower()};\n" + SCROLL.replace("// __ENTRY__", entry)
                self.check_js(js)

    def test_restore_and_reapply_weights(self):
        self.run_js(ACTIONS, ("setMetric", "applyMix", "writeMix", "queryForPage", "viewQuery", "syncView"))

    def test_comparison_and_search(self):
        self.run_js(SHARE, ("setMetric", "applyMix", "writeMix", "queryForPage", "viewQuery",
                            "syncView", "comparisonPair", "restorePair", "norm", "searchTerms"))

    def test_missing_reference_and_sizes(self):
        self.run_js(FALLBACKS, ("render", "sizes", "sliderSize", "showCalculation"))

    def run_js(self, actions, names):
        files = dict(build_site.public_site())
        multi = "\n".join(files[f"assets/{name}.js"].decode() for name in ("routes", "core", "home"))
        single = stage_hub.standalone().decode().split("<script>")[1].split("</script>")[0]
        for space, source in ((False, multi), (True, single)):
            with self.subTest(space=space):
                router = source[source.index("const sections="):source.index("const pageTemplates=")] if space else ""
                code = "\n".join(function(source, name) for name in names)
                js = f"const space={str(space).lower()};\n{router}\n{SETUP}\n{code}\n{actions}"
                self.check_js(js)

    def check_js(self, js):
        result = subprocess.run(["node", "-"], input=js, capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode, 0, result.stderr)
