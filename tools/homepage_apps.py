# RM Company 홈페이지(rm_home.html)에 앱 소개 칸에 쪽집게와 부르주아 되기를 더함.
# 원본이 예상한 파일일 때만 바꾸고, 바꾸기 전 파일은 backup_apps2_1230 에 남김.
import hashlib, os, shutil
DIR = os.path.expanduser('~/relaxing-sound-app')
F = os.path.join(DIR, 'rm_home.html')
OLD = '731062286271d1c2a55d96f967653fad43893b59af22d39a61fef722d69663ab'
NEW = 'c56cf59a3653991c9e86f25bec2c4bb7c5a84f960639cc3c24365d53cde2cb11'
# (시작 줄, 끝 줄, 새 내용)
EDITS = [
(77, 77, r'''#apps{word-break:keep-all}.biz.apps{grid-template-columns:repeat(4,1fr)}
@media (max-width:1100px){.biz.apps{grid-template-columns:1fr 1fr}}
@media (max-width:600px){.biz.apps{grid-template-columns:1fr}}
'''),
(172, 173, r'''  <div class="biz apps">
    <article class="card">
      <a class="shot" href="https://jjokjipge.vercel.app/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://jjokjipge.vercel.app/opengraph-image.png" alt="" loading="lazy" style="object-fit:contain;background:#F7F8FF"></a><span class="tag">중1~고3 · AI 내신 학원</span><h3>쪽집게</h3>
      <p>교과서와 프린트를 찍어 올리면 AI 강사 4명이 우리 학교 시험범위만 골라 가르쳐요. 7일 동안 무료로 써 볼 수 있어요.</p>
      <div class="links"><a href="https://jjokjipge.vercel.app/" target="_blank" rel="noopener">7일 무료로 써 보기</a></div>
    </article>
    <article class="card">
      <a class="shot" href="https://jjokjipge.vercel.app/games/bourgeois/index.html" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://jjokjipge.vercel.app/games/bourgeois/thumb.jpg" alt="" loading="lazy" style="object-position:85% top"></a><span class="tag">인생 시뮬레이션 게임</span><h3>부르주아 되기</h3>
      <p>재벌 3세, 스타트업 대표, 회사원, 유튜버로 살아 보며 슈퍼카와 펜트하우스, 전용기를 모아요.</p>
      <div class="links"><a href="https://jjokjipge.vercel.app/games/bourgeois/index.html" target="_blank" rel="noopener">인생 시작하기</a></div>
    </article>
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
        bak = os.path.join(DIR, 'backup_apps2_1230')
        os.makedirs(bak, exist_ok=True)
        shutil.copy2(F, os.path.join(bak, 'rm_home.html'))
        with open(F + '.tmp', 'wb') as w:
            w.write(out)
        os.replace(F + '.tmp', F)
        print('완료')
