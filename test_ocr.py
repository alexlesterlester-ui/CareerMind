import easyocr
from pathlib import Path

reader = easyocr.Reader(['en'], gpu=False)

# Project folder mein available images find karo
folder = Path(__file__).parent

images = []
for ext in ["*.png", "*.jpg", "*.jpeg", "*.webp"]:
    images.extend(folder.glob(ext))

if not images:
    print("ERROR: C:\\careermind folder mein koi image nahi mili.")
    print("Apni resume image is folder mein copy karo.")
else:
    image_path = images[0]
    print("Testing image:", image_path.name)

    results = reader.readtext(
        str(image_path),
        detail=0,
        paragraph=True
    )

    print("\nEXTRACTED RESUME TEXT:\n")

    for line in results:
        print(line)