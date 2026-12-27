"""Optional isolated browser QA. Only loads a local clean copy of the game."""
import asyncio
import importlib.metadata
import os
import shutil
import tempfile
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
PROOF = ROOT / "evidence"

async def run(browser, folder, touch):
    size = dict(width=412, height=850) if touch else dict(width=1366, height=900)
    ctx = await browser.new_context(viewport=size, has_touch=touch, is_mobile=touch,
                                    offline=True, locale="zh-CN", device_scale_factor=1)
    page = await ctx.new_page()
    external, errors = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda req: external.append(req.url.split(":")[0]) if not req.url.startswith("file:") else None)
    await page.goto((folder/"reference"/"index.html").as_uri())
    await page.wait_for_selector("#track")
    async def shot(name):
        await page.screenshot(path=PROOF/(name+".png"),full_page=True)
    async def text(id):
        return await page.locator("#"+id).inner_text()
    async def wait(id, value):
        await page.wait_for_function("([id,v])=>document.getElementById(id).innerText===v",arg=[id,value],timeout=50000)
    async def fits():
        return await page.evaluate("document.documentElement.scrollWidth<=window.innerWidth")
    assert await fits()
    await shot("phone" if touch else "start")
    if touch:
        sess=await ctx.new_cdp_session(page)
        points={}
        async def finger(button,active):
            b=await page.locator("#"+button).bounding_box()
            if active:
                points[button]=dict(id=1 if button=="gas" else 2,x=b["x"]+b["width"]/2,y=b["y"]+b["height"]/2)
            else:
                points.clear()  # touchEnd ends the complete simulated gesture
            await sess.send("Input.dispatchTouchEvent",
                {"type":"touchStart" if active else "touchEnd","touchPoints":list(points.values())})
        await finger("gas",True)
        await finger("right",True)
        await page.wait_for_timeout(210)
        assert await page.locator("#right").evaluate("b=>b.classList.contains('active')")
        assert await page.locator("#gas").evaluate("b=>b.classList.contains('active')")
        await finger("right",False)
        await finger("gas",True)
    else:
        await page.keyboard.down("ArrowUp")
        # Straight throttle for the reproducible desktop baseline.
    await wait("lap","2 / 1")
    if not touch:
        await shot("second-lap")
        await page.keyboard.press("p")
        paused=await text("lapTime")
        await page.wait_for_timeout(520)
        assert paused==await text("lapTime") and "继续" in await text("pause")
        await page.keyboard.up("ArrowUp")
        await page.keyboard.press("p")
        await page.keyboard.down("ArrowUp")
    await wait("lap","2 / 2")
    assert await text("sector")=="终点"
    result=await text("best")
    assert result!="--:--.--"
    if touch:
        await finger("gas",False)
        await shot("phone-finish")
        await page.locator("#retry").tap()
        await page.set_viewport_size({"width":850,"height":412})
        assert await fits()
        await shot("landscape")
    else:
        await page.keyboard.up("ArrowUp")
        await shot("finish")
        await page.keyboard.press("r")
    assert result==await text("best") and "影车" in await text("summary")
    assert await text("gates")=="0 / 5" and await text("lapTime")=="00:00.00"
    if not touch:
        await page.reload()
        assert result==await text("best")
        await page.keyboard.down("ArrowUp")
        await page.keyboard.down("ArrowRight")
        await page.wait_for_function("document.getElementById('lapTime').textContent >= '00:00.48'")
        await page.keyboard.up("ArrowRight")
        await wait("sector","北侧栈桥 · 内")
        await page.wait_for_function("document.getElementById('lapTime').textContent >= '00:01.70'")
        await shot("ghost")
        await page.keyboard.up("ArrowUp")
        await page.keyboard.press("r")
    await page.locator("#clear").click()
    assert await text("best")=="--:--.--"
    await page.goto((folder/"starter"/"index.html").as_uri())
    await page.wait_for_selector("canvas")
    await page.keyboard.down("ArrowRight")
    await page.wait_for_timeout(250)
    await page.keyboard.up("ArrowRight")
    assert await fits()
    assert not errors and not external,(len(errors),len(external))
    await ctx.close()
    return f"{'TOUCH' if touch else 'KEYBOARD'} {size['width']}x{size['height']} laps=2 best={result} restart=ok clear=ok errors=0 remote=0 starter=ok"

async def main():
    PROOF.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp)
        for name in ("reference","starter"):
            shutil.copytree(ROOT/name,folder/name)
        async with async_playwright() as pw:
            browser=await pw.chromium.launch(channel=os.environ.get("TIDE_BROWSER","chrome"),headless=True)
            try:
                print("Browser",browser.version,"Playwright",importlib.metadata.version("playwright"),"offline=True")
                results=await asyncio.gather(run(browser,folder,False),run(browser,folder,True),return_exceptions=True)
                for r in results:
                    if isinstance(r,Exception): raise r
                    print(r)
            finally:
                await browser.close()
if __name__=="__main__":
    asyncio.run(main())
