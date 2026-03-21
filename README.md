# Thailand Light Atlas 🇹🇭

เว็บแสดงแผนที่ประเทศไทยผ่านแสงไฟยามค่ำคืน เปรียบเทียบ 2019 vs 2024
ออกแบบตามหลัก Cartographic Design และ Apple-inspired UI
https://zewll-gif.github.io/thailand-light-atlas/
---

## โครงสร้างโปรเจกต์

```
thailand-light-atlas/
├── index.html          ← หน้าเว็บหลัก
├── css/
│   └── style.css       ← สไตล์ทั้งหมด (Dark/Light mode, layout, components)
├── js/
│   └── main.js         ← Interactivity (theme toggle, map switching, animations)
├── images/
│   ├── NL_2019.tif     ← Night Lights 2019 (PNG โปร่งใส)
│   ├── NL_2024.tif     ← Night Lights 2024 (PNG โปร่งใส)
│   ├── LU_2019.tif     ← Land Use 2019    (PNG โปร่งใส)
│   └── LU_2024.tif     ← Land Use 2024    (PNG โปร่งใส)
└── README.md
```

---

## วิธีใช้งานใน VSCode

1. เปิดโฟลเดอร์ `thailand-light-atlas/` ใน VSCode
2. ติดตั้ง extension **Live Server** (ritwickdey.LiveServer)
3. คลิกขวาที่ `index.html` → **Open with Live Server**
4. เว็บจะเปิดที่ `http://127.0.0.1:5500`

> ⚠️ ต้องเปิดผ่าน Live Server หรือ HTTP server เพราะ browser บล็อกการโหลดไฟล์ local
> ถ้าจะเปิดด้วย Python ก็ใช้: `python3 -m http.server 8000`

---

## แทนที่ภาพจริงจาก GEE

ภาพใน `images/` เป็นภาพที่ generate ขึ้นมา ถ้าต้องการใช้ภาพจริง:

1. Export จาก GEE ตามโค้ด `gee_script.js` ที่ให้มา
2. แปลงไฟล์ `.tif` เป็น `.tif` โปร่งใส:

```python
from PIL import Image
import numpy as np

def tif_to_transparent_png(tif_path, png_path, bg_threshold=15):
    img = Image.open(tif_path).convert('RGBA')
    data = np.array(img)
    r, g, b, a = data[:,:,0], data[:,:,1], data[:,:,2], data[:,:,3]
    black_mask = (r < bg_threshold) & (g < bg_threshold) & (b < bg_threshold)
    data[black_mask, 3] = 0
    Image.fromarray(data).save(png_path)
```

3. ใส่ไฟล์ผลลัพธ์ใน `images/` ตามชื่อ:
   - `NL_2019.tif`, `NL_2024.tif`
   - `LU_2019.tif`, `LU_2024.tif`

---

## หลัก Cartographic Design ที่ใช้

| หลักการ | การนำไปใช้ |
|---------|-----------|
| **Visual Hierarchy** | พื้นหลังโปร่งใส เน้น Figure |
| **Spectral Colour Ramp** | มืด→น้ำเงิน→เหลือง→แดง ตาม avg_rad |
| **Graphic Scale Bar** | 0–600 km สลับดำ-ขาว USGS |
| **North Arrow** | มุมล่างซ้าย ตาม ICA Guidelines |
| **Legend Clarity** | Swatch + Source block ครบถ้วน |
| **Temporal Control** | Dry Season เดียวกัน มี.ค.–เม.ย. |

---

## Data Sources

- **Night Lights**: NOAA VIIRS DNB Monthly V1 (`NOAA/VIIRS/DNB/MONTHLY_V1/VCMSLCFG`)
- **Land Use**: Google Dynamic World V1 10m (`GOOGLE/DYNAMICWORLD/V1`)
- **Boundary**: USDOS LSIB Simple 2017 (`USDOS/LSIB_SIMPLE/2017`)
- **Platform**: Google Earth Engine
