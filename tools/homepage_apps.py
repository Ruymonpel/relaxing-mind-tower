# RM Company 홈페이지(rm_home.html)에 앱 소개 칸과 메뉴를 넣음.
# 원본이 예상한 파일일 때만 바꾸고, 바꾸기 전 파일은 backup_apps_1230 에 남김.
import hashlib, os, shutil
DIR = os.path.expanduser('~/relaxing-sound-app')
F = os.path.join(DIR, 'rm_home.html')
OLD = 'a2f75e15c84cfab5466792b417513a23a09b632c3c9d0b16682e345f7c87c4c7'
NEW = '731062286271d1c2a55d96f967653fad43893b59af22d39a61fef722d69663ab'
# (시작 줄, 끝 줄, 새 내용)
EDITS = [
(76, 76, r'''.card .shot{display:block;margin:-26px -26px 6px;border-radius:21px 21px 0 0;overflow:hidden;background:#EDE9FE;aspect-ratio:16/10}.card .shot img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
'''),
(104, 105, r'''  <nav aria-label="주요 메뉴"><a href="#biz">사업 소개</a><a href="#apps">앱</a><a href="#ai">AI 오피스</a><a href="#contact">문의</a></nav>
'''),
(165, 165, r'''    </article>
  </div>
</div></section>

<section id="apps" style="padding-top:0"><div class="wrap">
  <div class="sec-h"><h2>알엠 컴퍼니의 앱</h2><p>설치 없이 바로 열리고, 모두 무료로 시작할 수 있어요.</p></div>
  <div class="biz">
    <article class="card">
      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/rpg/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/rpg.jpg" alt="" loading="lazy"></a><span class="tag">10대부터 어른까지 · RPG</span><h3>꿈지기: 잠들지 않는 달</h3>
      <p>달이 지지 않는 마을에서 이웃의 악몽 속으로 들어가 잠을 되찾아 주는 이야기예요. 마지막 선택에 따라 결말이 달라져요.</p>
      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/rpg/" target="_blank" rel="noopener">모험 시작하기</a></div>
    </article>
    <article class="card">
      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/studio/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/studio.jpg" alt="" loading="lazy"></a><span class="tag">쇼츠를 만드는 사람에게</span><h3>쇼츠 드라마 스튜디오</h3>
      <p>이야기를 적으면 8초 컷으로 나눠 영상 AI용 프롬프트를 쓰고, 자막과 썸네일까지 이어서 만들어요.</p>
      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/studio/" target="_blank" rel="noopener">첫 화 만들기</a></div>
    </article>
    <article class="card">
      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/tower/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/tower.jpg" alt="" loading="lazy"></a><span class="tag">여러 채널을 운영하는 사람에게</span><h3>크리에이터 관제탑</h3>
      <p>유튜브, 블로그, 인스타그램의 목표와 수익을 한 화면에 모으고 AI 직원의 초안을 받아 봐요.</p>
      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/tower/" target="_blank" rel="noopener">내 채널 넣기</a></div>
    </article>
    <article class="card">
      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/sleep/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/sleep.jpg" alt="" loading="lazy"></a><span class="tag">밤낮이 바뀌는 사람에게</span><h3>교대잠</h3>
      <p>근무표를 넣으면 언제 자고, 언제 쪽잠을 자고, 커피를 언제까지 마실지 알려 줘요.</p>
      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/sleep/" target="_blank" rel="noopener">오늘 잘 시간 보기</a></div>
    </article>
    <article class="card">
      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/kids/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/kids.jpg" alt="" loading="lazy"></a><span class="tag">유치원~초등 4학년</span><h3>별씨앗 학교</h3>
      <p>한글, 수, 구구단, 영어, 시계를 놀이로 배워요. 무료이고 광고와 결제가 없어요.</p>
      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/kids/" target="_blank" rel="noopener">아이와 열어 보기</a></div>
    </article>
    <article class="card">
      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/game/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/game.jpg" alt="" loading="lazy"></a><span class="tag">잠깐 쉬고 싶을 때</span><h3>달빛 활공</h3>
      <p>손가락 하나로 밤 능선을 나는 종이학 게임이에요. 매일 새로운 하늘이 열려요.</p>
      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/game/" target="_blank" rel="noopener">지금 날기</a></div>
'''),
]
sha = lambda b: hashlib.sha256(b).hexdigest()
raw = open(F, 'rb').read()
if sha(raw) == NEW:
    print('이미 바뀌어 있습니다')
elif sha(raw) != OLD:
    print('실패: 홈페이지 파일이 예상과 달라 바꾸지 않았습니다')
else:
    lines = raw.decode('utf-8').splitlines(True)
    for a, b, text in reversed(EDITS):
        lines[a:b] = [text]
    out = ''.join(lines).encode('utf-8')
    if sha(out) != NEW:
        print('실패: 결과가 예상과 달라 바꾸지 않았습니다')
    else:
        bak = os.path.join(DIR, 'backup_apps_1230')
        os.makedirs(bak, exist_ok=True)
        shutil.copy2(F, os.path.join(bak, 'rm_home.html'))
        with open(F + '.tmp', 'wb') as w:
            w.write(out)
        os.replace(F + '.tmp', F)
        print('완료')
