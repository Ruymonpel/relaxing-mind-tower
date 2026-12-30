"""대표님이 승인한 블로그 글을 책방용 책으로 묶음.  쓰는 법: python3 server/blog_books.py <타워 vm 폴더>"""
import json, os, sys
tower = os.path.abspath(sys.argv[1]); out = os.environ.get('BOOKS_DIR') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'books')
sys.path.insert(0, tower); os.chdir(tower)
import ebook
src = ebook.sources(); os.makedirs(out, exist_ok=True); n = 0
for i in range(0, len(src), 4):
    part = src[i:i + 4]; n += 1
    book = {'t': f'블로그에서 온 밤 {n}권', 'a': 'Relaxing Mind', 'd': part[0]['title'],
            'ch': [{'h': s['title'], 'p': [x.strip() for x in s['body'].split('\n\n') if x.strip()]} for s in part]}
    with open(os.path.join(out, f'blog-{n}.json'), 'w', encoding='utf-8') as f: json.dump(book, f, ensure_ascii=False)
print(f'글 {len(src)}편으로 책 {n}권을 만들었습니다' if n else '승인된 글이 아직 없습니다')
