import json,shutil,subprocess
from pathlib import Path
import argparse
a=argparse.ArgumentParser();a.add_argument('--only');a.add_argument('--refresh-shared',action='store_true');a.add_argument('--strict',action='store_true');a.add_argument('--output',default='Hen-Nhau-O-Sai-Gon-3D.html');o=a.parse_args()
where=Path('scene-overrides')
if o.only is None and not o.refresh_shared and Path('release-scenes.json').exists():o.only=','.join(json.loads(Path('release-scenes.json').read_text()))
chapters=[
 ('benthanh','Chợ Bến Thành','Bến Thành','Trung tâm','Cửa Nam, tháp đồng hồ và các ngành hàng',10.7725,106.6980,[-52,-17]),
 ('leloi','Lê Lợi · Pasteur','Lê Lợi','Trung tâm','Vỉa hè, xe máy, xe buýt và đèn giao thông',10.7732,106.7001,[-96,-19]),
 ('centre','Saigon Centre','Saigon Centre','Trung tâm','Mặt tiền Lê Lợi và giải thích sảnh L1',10.7731,106.7004,[-91,9]),
 ('rex','Rex Hotel · Rooftop Garden','Rex','Trung tâm','Mặt tiền khách sạn và vườn trên sân thượng',10.7754,106.7020,[38,-28]),
 ('nhahat','Nhà hát Thành phố','Nhà hát','Trung tâm','Mặt tiền Lam Sơn và khán phòng',10.7765,106.7037,[61,-60]),
 ('caravelle','Caravelle · Saigon Saigon Rooftop','Caravelle','Công trường Lam Sơn','Mặt tiền và sân thượng tầng 9',10.77619,106.70365,[49,-20]),
 ('nguyenhue','Phố đi bộ Nguyễn Huệ','Nguyễn Huệ','Trung tâm','Quảng trường, đài phun nước, chung cư 42',10.7740,106.7035,[42,-15]),
 ('bachdang','Bến Bạch Đằng','Bạch Đằng','Bờ sông','Công viên ven sông và ga Waterbus',10.7730,106.7069,[77,17]),
 ('thuthiem','Bờ sông Thủ Thiêm · Cầu Ba Son','Thủ Thiêm','Bờ đông','Công viên ven sông và cầu dây văng',10.77458,106.71004,[43,23]),
 ('metro','Metro số 1 · Ba Son','Ga Ba Son','Tuyến Bến Thành – Suối Tiên','Lối xuống, nhà ga và trải nghiệm Metro',10.7833,106.7111,[64,11]),
 ('gavanthanh','Metro số 1 · Ga Công viên Văn Thánh','Ga Văn Thánh','Bình Thạnh','Ga trên cao cạnh khu du lịch Văn Thánh',10.79613,106.71537,[29,-52]),
 ('vanthanh','Khu du lịch Văn Thánh','Văn Thánh','Bình Thạnh','Hồ sen, lối vườn và ga Metro lân cận',10.7954,106.7161,[50,-44]),
 ('landmark','Landmark 81','Landmark 81','Bình Thạnh','Khối tháp và lối dạo ven sông',10.7950,106.7219,[34,-8]),
 ('thaodien','Metro số 1 · Ga Thảo Điền','Ga Thảo Điền','Phía đông','Ga trên cao và cầu bộ hành',10.80090,106.73340,[23,-29]),
 ('gadhqg','Metro số 1 · Ga Đại học Quốc gia','Ga ĐHQG','Phía đông','Nhà ga trên cao và hướng đi Suối Tiên',10.87900,106.80388,[-71,24]),
 ('suoitien','Khu du lịch Suối Tiên','Suối Tiên','Phía đông','Cảnh quan chủ đề văn hóa và vườn nước',10.8658,106.8007,[-18,17]),
 ('zoo','Thảo Cầm Viên Sài Gòn','Thảo Cầm Viên','Nguyễn Bỉnh Khiêm','Cổng, di sản và vườn cây',10.7868,106.7068,[74,-48]),
 ('ussh','ĐH KHXH&NV · Đinh Tiên Hoàng','ĐH KHXH&NV','Nguyễn Bỉnh Khiêm','Cơ sở 10–12 Đinh Tiên Hoàng',10.78570,106.70280,[76,-35]),
 ('leduan','Lê Duẩn · Nguyễn Bỉnh Khiêm','Lê Duẩn','Trung tâm','Hàng cây, vỉa hè và đường tới Thảo Cầm Viên',10.78594,106.70380,[63,-63]),
 ('dongkhoi','Đường Đồng Khởi','Đồng Khởi','Trung tâm','Mặt phố giữa Lam Sơn và Công Xã Paris',10.7784,106.7022,[32,-26]),
 ('duongsach','Đường sách Nguyễn Văn Bình','Đường sách','Công Xã Paris','Dãy quầy sách và góc đọc công cộng',10.7810,106.6999,[-101,-105]),
 ('ducba','Nhà thờ Đức Bà','Đức Bà','Công Xã Paris','Ngoại thất và phần chỉnh trang theo tư liệu',10.7798,106.6990,[-91,-72]),
 ('buudien','Bưu điện Thành phố','Bưu điện','Công Xã Paris','Mặt tiền có đồng hồ và gian sảnh vòm',10.7800,106.7003,[-75,-46]),
 ('dinh','Dinh Độc Lập','Dinh Độc Lập','Công viên 30/4','Mặt tiền hướng Lê Duẩn và phòng nội các',10.7771,106.6954,[-97,-16]),
 ('tandinh','Nhà thờ Tân Định','Tân Định','Hai Bà Trưng','Mặt tiền tháp chuông và chi tiết kiến trúc',10.78835,106.69066,[-60,-38]),
 ('phohoa','Phở Hòa Pasteur','Phở Hòa','Pasteur','Mặt phố, phòng ăn và tô phở',10.78680,106.68905,[-28,-51]),
 ('taodan','Công viên Tao Đàn','Tao Đàn','Trung tâm','Cổng công viên, cây cổ thụ và sân đền',10.7745,106.6915,[-75,-41]),
 ('huynhhoa','Bánh Mì Huynh Hoa','Bánh mì Huynh Hoa','Lê Thị Riêng','Mặt tiền và lát cắt bánh mì',10.77129,106.69329,[-75,-11]),
 ('buivien','Phố đi bộ Bùi Viện','Bùi Viện','Khu phố Tây','Dãy phố đêm và giao lộ',10.7679,106.6942,[-82,20]),
 ('hcmus','ĐH Khoa học Tự nhiên · Nguyễn Văn Cừ','ĐH KHTN','Nguyễn Văn Cừ','Cơ sở 227 Nguyễn Văn Cừ',10.76245,106.68215,[-86,13]),
 ('comtam','Cơm tấm Nguyễn Văn Cừ','Cơm tấm','Nguyễn Văn Cừ','Mặt phố và cách bày dĩa cơm tấm',10.75688,106.68522,[-35,24]),
 ('hothiky','Chợ hoa Hồ Thị Kỷ','Hồ Thị Kỷ','Phía tây trung tâm','Hẻm hoa và dãy quầy ăn',10.7655,106.6777,[-68,23]),
 ('binhtay','Chợ Bình Tây','Bình Tây','Chợ Lớn','Cổng chợ, sân trong và hàng sỉ',10.7504,106.6514,[15,21]),
 ('damsen','Công viên Văn hóa Đầm Sen','Đầm Sen','Phía tây','Hồ, đu quay đứng và thuyền thiên nga',10.7682,106.6375,[12,24]),
 ('nguyenhuutho','Nguyễn Hữu Thọ · trước cổng TDTU','Nguyễn Hữu Thọ','Phía nam','Trục đường và lối tiếp cận trường',10.7327,106.6989,[-87,36]),
 ('tdtu-campus','TDTU · Khuôn viên','TDTU','Phía nam','Cổng Nguyễn Hữu Thọ, các khối học và khu thể thao',10.7324,106.6998,[19,22]),
 ('tdtu','TDTU · Thư viện INSPiRE','TDTU','Phía nam','INSPiRE và các không gian đã đối chiếu',10.7324,106.6998,[19,22]),
 ('crescent','Crescent Mall','Crescent Mall','Phú Mỹ Hưng','Mặt hồ và sảnh trung tâm có thang cuốn',10.72860,106.71818,[-78,-14]),
 ('anh-sao','Cầu Ánh Sao','Cầu Ánh Sao','Khu Nam','Cầu đi bộ và Hồ Bán Nguyệt',10.7276,106.7192,[20,13]),
 ('binhkhanh','Phà Bình Khánh','Phà Bình Khánh','Khu Nam – Cần Giờ','Bến phà, lối xuống và đoạn qua sông',10.65730,106.74670,[17,11]),
 ('cangio','Rừng ngập mặn Cần Giờ','Cần Giờ','Ven biển','Lạch nước, đước và trải nghiệm rừng ngập mặn',10.48944,106.79582,[-45,-12]),
]
backlog=[
'Bản 3D dựa trên ảnh, sơ đồ và nguồn công khai; không phải bản quét đo đạc từng địa điểm.',
'Kích thước, biển hiệu nhỏ, một số nội thất và làn xe có thể là mô phỏng. Mục Có gì ở đây? ghi rõ từng trường hợp.',
'Các đoạn chuyển xa dùng bản đồ khái quát, không dựng từng mét mặt phố hoặc các lối đi chưa đối chiếu.'
]
imports=[];rows=[];missing=[];omitted=[]
for id,title,short,area,subtitle,lat,lng,label in chapters:
 if o.only and id not in o.only.split(','):
  omitted.append(title);continue
 dst=Path(id+'.js');src=where/dst
 if o.refresh_shared and src.is_file():shutil.copy2(src,dst)
 if not dst.is_file():missing.append(title);continue
 name=id.replace('-', '_')
 imports.append(f'import {{build as {name}}} from "./{id}.js";')
 m=dict(id=id,title=title,short=short,area=area,subtitle=subtitle,lat=lat,lng=lng,label=label)
 rows.append('{...'+json.dumps(m,ensure_ascii=False)+',build:'+name+'}')
if missing and o.strict:raise SystemExit('Missing: '+', '.join(missing))
Path('registry.js').write_text('\n'.join(imports)+'\nexport const library=['+',\n'.join(rows)+'];\nexport const directory='+json.dumps(['Chưa ghép: '+x for x in missing+omitted]+backlog,ensure_ascii=False)+';')
subprocess.run(['./node_modules/.bin/esbuild','engine.js','--bundle','--minify','--outfile=bundle.js'],check=True)
html=Path('shell.html').read_text().replace('/* BUNDLE */',Path('bundle.js').read_text().replace('</script','<\\/script'))
Path(o.output).write_text(html)
print('Build:',len(rows),'scenes',len(html.encode()),'bytes; unbuilt:',missing)
