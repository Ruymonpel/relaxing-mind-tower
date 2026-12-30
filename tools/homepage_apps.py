# RM Company 홈페이지(rm_home.html)를 예전 배치에 사업 소개 그림과 한벌·번호 화실 카드, 유튜브 단추를 더한 판으로 바꿈. 앞서 나간 열한 가지 판 모두에서 동작.
# 아는 파일일 때만 바꾸고, 바꾸기 전 파일은 backup_paint_1231 에 남김.
import hashlib, os, shutil, urllib.request
DIR = os.path.expanduser('~/relaxing-sound-app')
F = os.path.join(DIR, 'rm_home.html')
CHECK = os.environ.get('RM_CHECK', 'https://ruymonpel.github.io/relaxing-mind-tower/app/paint/')
NEW = 'a9208393946fb5bdde2337ca3e9d1cccd1d7b6ade9cfda5a53fc9f69d01555bb'
# 원본 해시: (시작 줄, 끝 줄, 새 줄 시작, 새 줄 끝)
PLANS = {
    'a2f75e15c84cfab5466792b417513a23a09b632c3c9d0b16682e345f7c87c4c7': [(76, 76, 76, 77), (104, 105, 105, 106), (131, 131, 132, 133), (134, 135, 136, 137), (137, 137, 139, 140), (139, 141, 142, 144), (143, 143, 146, 147), (149, 149, 153, 154), (155, 155, 160, 161), (161, 161, 167, 168), (165, 165, 172, 218)],
    '731062286271d1c2a55d96f967653fad43893b59af22d39a61fef722d69663ab': [(132, 132, 132, 133), (135, 136, 136, 137), (138, 138, 139, 140), (140, 142, 142, 144), (144, 144, 146, 147), (150, 150, 153, 154), (156, 156, 160, 161), (162, 162, 167, 168), (202, 202, 208, 218)],
    'c56cf59a3653991c9e86f25bec2c4bb7c5a84f960639cc3c24365d53cde2cb11': [(77, 80, 77, 77), (135, 135, 132, 133), (138, 139, 136, 137), (141, 141, 139, 140), (143, 145, 142, 144), (147, 147, 146, 147), (153, 153, 153, 154), (159, 159, 160, 161), (165, 165, 167, 168), (175, 186, 178, 179), (215, 215, 208, 218)],
    '0cb8abc272c71f56ce81bb4a307638df45980a23db1204fa8d34466fb9d36931': [(76, 76, 76, 77), (99, 124, 100, 100), (129, 130, 105, 106), (138, 139, 114, 115), (152, 211, 128, 128), (215, 215, 132, 133), (218, 219, 136, 137), (221, 221, 139, 140), (223, 225, 142, 144), (227, 227, 146, 147), (233, 233, 153, 154), (239, 239, 160, 161), (245, 245, 167, 168), (249, 249, 172, 218)],
    '47e675fd4aa358a7c38445ecf548e3748bd0f6b0ab212c68172610ca24dd1a34': [(5, 12, 5, 7), (14, 15, 9, 10), (81, 81, 76, 77), (104, 129, 100, 100), (134, 135, 105, 106), (143, 144, 114, 115), (157, 224, 128, 128), (228, 228, 132, 133), (231, 232, 136, 137), (234, 234, 139, 140), (236, 238, 142, 144), (240, 240, 146, 147), (246, 246, 153, 154), (252, 252, 160, 161), (258, 258, 167, 168), (262, 262, 172, 218)],
    '4aef5e8c9d7618705c1927ade220a0e32daec05b4aef652f5ba82cf1aa4658fc': [(5, 12, 5, 7), (14, 15, 9, 10), (81, 81, 76, 77), (104, 131, 100, 100), (136, 137, 105, 106), (145, 146, 114, 115), (159, 226, 128, 128), (230, 231, 132, 134), (233, 234, 136, 137), (236, 237, 139, 141), (238, 240, 142, 144), (242, 243, 146, 148), (248, 249, 153, 155), (254, 255, 160, 162), (260, 261, 167, 169), (264, 264, 172, 218)],
    'e03bb40f47b707d3a7486907e6532678ea52a9aa9bab0b13c96f2dbd10caee68': [(136, 137, 136, 137), (139, 140, 139, 140), (142, 144, 142, 144), (208, 208, 208, 218)],
    '9ef60cb294434e67d2353d2eea979d176a79140966f96980fc60817a9ba43e1d': [(136, 137, 136, 137), (142, 144, 142, 144), (208, 208, 208, 218)],
    'd5d3ba587028f3d30c8a024e661beeb9ac2c1624dfb3f5742d63c5cc2b14a6b8': [(136, 137, 136, 137), (142, 144, 142, 144), (213, 213, 213, 218)],
    'efbbc66087f7410fbdf45c902d8c0348df166f175f7aa8dd21a9aafd2200beed': [(136, 137, 136, 137), (142, 143, 142, 143), (213, 213, 213, 218)],
    '2dc0f228044a5ec7eed6f460735071802a01f123968b21f26007aa5ebdcad75e': [(214, 214, 214, 219)],
}
LINES = {
    5: '<title>알엠 컴퍼니 RM COMPANY · 마음은 쉬게, 배움은 쉽게</title>\n',
    6: '<meta name="description" content="알엠 컴퍼니는 AI 직원들과 함께 힐링 사운드·감성 드라마 콘텐츠와 AI 내신 학원 \'쪽집게\'를 만드는 회사입니다.">\n',
    9: '<meta property="og:image" content="/office_hero.jpg">\n',
    76: '.card .shot{display:block;margin:-26px -26px 6px;border-radius:21px 21px 0 0;overflow:hidden;background:#EDE9FE;aspect-ratio:16/10}.card .shot img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}\n',
    105: '  <nav aria-label="주요 메뉴"><a href="#biz">사업 소개</a><a href="#apps">앱</a><a href="#ai">AI 오피스</a><a href="#contact">문의</a></nav>\n',
    114: '    <div class="btns"><a class="btn pri" href="#biz">사업 둘러보기 →</a><a class="btn" href="#contact">협업 · 제휴 문의</a></div>\n',
    132: '      <span class="shot"><img src="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@dcf229be78eaeccae6d051a3924fb8e0ede99af2/app/portal/biz-sound2.webp" alt="비 내리는 숲속의 따뜻한 거실" loading="lazy"></span>\n',
    133: '      <div class="ic">🌧️</div><span class="tag">힐링 사운드 네트워크</span><h3>Relaxing Sound</h3>\n',
    136: '      <div class="links"><a href="https://www.youtube.com/@foryoursleeping" target="_blank" rel="noopener">YouTube Relaxing Sound</a><a href="https://www.instagram.com/relaxingyoursound/" target="_blank" rel="noopener">Instagram @relaxingyoursound</a></div>\n',
    139: '      <span class="shot"><img src="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@8f36e329cc7c4eac9ba2627d378d885757c9b4fe/app/portal/biz-melo3.webp" alt="센강 배 위에서 우산을 돌려주며 웃는 멜로 한 스푼의 두 주인공" loading="lazy"></span>\n',
    140: '      <div class="ic">🎬</div><span class="tag">감성 숏드라마</span><h3>멜로 한 스푼</h3>\n',
    142: '      <ul><li>시리즈형 숏드라마 · 감성 영상</li><li>유튜브 멜로 한 스푼 · 인스타그램</li></ul>\n',
    143: '      <div class="links"><a href="https://www.youtube.com/@rainromance-kr" target="_blank" rel="noopener">YouTube 멜로 한 스푼</a><a href="https://www.instagram.com/melo.on.rainyday/" target="_blank" rel="noopener">Instagram @melo.on.rainyday</a></div>\n',
    146: '      <span class="shot"><img src="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@dcf229be78eaeccae6d051a3924fb8e0ede99af2/app/portal/biz-school.webp" alt="쪽집게 학교 교문" loading="lazy"></span>\n',
    147: '      <div class="ic">📚</div><span class="tag">중1~고3 · 우리 학교 맞춤 AI 내신 학원</span><h3>쪽집게</h3>\n',
    153: '      <span class="shot"><img src="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@dcf229be78eaeccae6d051a3924fb8e0ede99af2/app/portal/biz-words.webp" alt="책으로 가득한 서재" loading="lazy"></span>\n',
    154: '      <div class="ic">📖</div><span class="tag">출판 · 블로그</span><h3>책과 글</h3>\n',
    160: '      <span class="shot"><img src="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@dcf229be78eaeccae6d051a3924fb8e0ede99af2/app/portal/biz-office.webp" alt="모니터가 둘러싼 관제실" loading="lazy"></span>\n',
    161: '      <div class="ic">🤖</div><span class="tag">자체 운영 시스템</span><h3>AI 오피스 · 관제탑</h3>\n',
    167: '      <span class="shot"><img src="https://cdn.jsdelivr.net/gh/ruymonpel/relaxing-mind-tower@dcf229be78eaeccae6d051a3924fb8e0ede99af2/app/portal/biz-meet.webp" alt="회의 테이블이 놓인 회의실" loading="lazy"></span>\n',
    168: '      <div class="ic">🤝</div><span class="tag">함께 만들어요</span><h3>협업 · 제휴</h3>\n',
    172: '    </article>\n',
    173: '  </div>\n',
    174: '</div></section>\n',
    175: '\n',
    176: '<section id="apps" style="padding-top:0"><div class="wrap">\n',
    177: '  <div class="sec-h"><h2>알엠 컴퍼니의 앱</h2><p>설치 없이 바로 열리고, 모두 무료로 시작할 수 있어요.</p></div>\n',
    178: '  <div class="biz">\n',
    179: '    <article class="card">\n',
    180: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/rpg/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/rpg.jpg" alt="" loading="lazy"></a><span class="tag">10대부터 어른까지 · RPG</span><h3>꿈지기: 잠들지 않는 달</h3>\n',
    181: '      <p>달이 지지 않는 마을에서 이웃의 악몽 속으로 들어가 잠을 되찾아 주는 이야기예요. 마지막 선택에 따라 결말이 달라져요.</p>\n',
    182: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/rpg/" target="_blank" rel="noopener">모험 시작하기</a></div>\n',
    183: '    </article>\n',
    184: '    <article class="card">\n',
    185: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/studio/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/studio.jpg" alt="" loading="lazy"></a><span class="tag">쇼츠를 만드는 사람에게</span><h3>쇼츠 드라마 스튜디오</h3>\n',
    186: '      <p>이야기를 적으면 8초 컷으로 나눠 영상 AI용 프롬프트를 쓰고, 자막과 썸네일까지 이어서 만들어요.</p>\n',
    187: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/studio/" target="_blank" rel="noopener">첫 화 만들기</a></div>\n',
    188: '    </article>\n',
    189: '    <article class="card">\n',
    190: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/tower/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/tower.jpg" alt="" loading="lazy"></a><span class="tag">여러 채널을 운영하는 사람에게</span><h3>크리에이터 관제탑</h3>\n',
    191: '      <p>유튜브, 블로그, 인스타그램의 목표와 수익을 한 화면에 모으고 AI 직원의 초안을 받아 봐요.</p>\n',
    192: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/tower/" target="_blank" rel="noopener">내 채널 넣기</a></div>\n',
    193: '    </article>\n',
    194: '    <article class="card">\n',
    195: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/sleep/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/sleep.jpg" alt="" loading="lazy"></a><span class="tag">밤낮이 바뀌는 사람에게</span><h3>교대잠</h3>\n',
    196: '      <p>근무표를 넣으면 언제 자고, 언제 쪽잠을 자고, 커피를 언제까지 마실지 알려 줘요.</p>\n',
    197: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/sleep/" target="_blank" rel="noopener">오늘 잘 시간 보기</a></div>\n',
    198: '    </article>\n',
    199: '    <article class="card">\n',
    200: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/kids/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/kids.jpg" alt="" loading="lazy"></a><span class="tag">유치원~초등 4학년</span><h3>별씨앗 학교</h3>\n',
    201: '      <p>한글, 수, 구구단, 영어, 시계를 놀이로 배워요. 무료이고 광고와 결제가 없어요.</p>\n',
    202: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/kids/" target="_blank" rel="noopener">아이와 열어 보기</a></div>\n',
    203: '    </article>\n',
    204: '    <article class="card">\n',
    205: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/game/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/img/game.jpg" alt="" loading="lazy"></a><span class="tag">잠깐 쉬고 싶을 때</span><h3>달빛 활공</h3>\n',
    206: '      <p>손가락 하나로 밤 능선을 나는 종이학 게임이에요. 매일 새로운 하늘이 열려요.</p>\n',
    207: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/game/" target="_blank" rel="noopener">지금 날기</a></div>\n',
    208: '    </article>\n',
    209: '    <article class="card">\n',
    210: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/hanbul/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/portal/hanbul.webp" alt="" loading="lazy"></a><span class="tag">패션 회사와 디자이너에게</span><h3>한벌</h3>\n',
    211: '      <p>옷 종류와 치수를 넣으면 도식화를 그리고, 요척과 미니마카를 내고, 자재 리스트와 작업지시서까지 만들어요.</p>\n',
    212: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/hanbul/" target="_blank" rel="noopener">옷 만들기</a></div>\n',
    213: '    </article>\n',
    214: '    <article class="card">\n',
    215: '      <a class="shot" href="https://ruymonpel.github.io/relaxing-mind-tower/app/paint/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="https://ruymonpel.github.io/relaxing-mind-tower/app/portal/paint.webp" alt="" loading="lazy"></a><span class="tag">어려운 그림 색칠 게임</span><h3>번호 화실</h3>\n',
    216: '      <p>천 조각 안팎으로 나뉜 어려운 그림을 다섯 단계로 칠합니다. 내 사진도 도안이 됩니다.</p>\n',
    217: '      <div class="links"><a href="https://ruymonpel.github.io/relaxing-mind-tower/app/paint/" target="_blank" rel="noopener">그림 고르기</a></div>\n',
    218: '    </article>\n',
}
sha = lambda b: hashlib.sha256(b).hexdigest()


def main():
    raw = open(F, 'rb').read()
    if sha(raw) == NEW:
        return print('이미 바뀌어 있습니다')
    if sha(raw) not in PLANS:
        return print('실패: 홈페이지 파일이 예상과 달라 바꾸지 않았습니다 (' + sha(raw)[:12] + ')')
    try:
        urllib.request.urlopen(CHECK, timeout=20).close()
    except Exception:
        return print('잠깐: 새 앱이 아직 공개되지 않아 홈페이지를 바꾸지 않았습니다')
    lines = raw.decode('utf-8').splitlines(True)
    for a, b, k, l in reversed(PLANS[sha(raw)]):
        lines[a:b] = [LINES[x] for x in range(k, l)]
    out = ''.join(lines).encode('utf-8')
    if sha(out) != NEW:
        return print('실패: 결과가 예상과 달라 바꾸지 않았습니다')
    bak = os.path.join(DIR, 'backup_paint_1231')
    os.makedirs(bak, exist_ok=True)
    shutil.copy2(F, os.path.join(bak, 'rm_home.html'))
    with open(F + '.tmp', 'wb') as w:
        w.write(out)
    os.replace(F + '.tmp', F)
    print('완료')


main()
