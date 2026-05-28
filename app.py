from fastapi import FastAPI, UploadFile, File, Request
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from skimage.metrics import structural_similarity
import numpy as np
import cv2
import imutils
import os
import base64

app = FastAPI()

# ── CORS (allows browser fetch from any origin during dev) ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static files & templates ──
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# ── Folders ──
UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "outputs"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


# ── Helper: image file → base64 string ──
def image_to_base64(path: str) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


# ── Serve frontend ──
@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(request=request, name="index.html")


# ── Compare endpoint ──
@app.post("/compare")
async def compare_images(
    original: UploadFile = File(...),   # matches FormData field name in JS
    tampered: UploadFile = File(...)    # matches FormData field name in JS
):
    # Save uploaded files
    original_path = os.path.join(UPLOAD_FOLDER, "original.png")
    tampered_path = os.path.join(UPLOAD_FOLDER, "tampered.png")

    with open(original_path, "wb") as f:
        f.write(await original.read())

    with open(tampered_path, "wb") as f:
        f.write(await tampered.read())

    # Resize using PIL
    Image.open(original_path).resize((250, 160)).save(original_path)
    Image.open(tampered_path).resize((250, 160)).save(tampered_path)

    # Read with OpenCV
    img_original = cv2.imread(original_path)
    img_tampered = cv2.imread(tampered_path)

    # Grayscale
    gray_original = cv2.cvtColor(img_original, cv2.COLOR_BGR2GRAY)
    gray_tampered = cv2.cvtColor(img_tampered, cv2.COLOR_BGR2GRAY)

    # SSIM
    (score, diff) = structural_similarity(gray_original, gray_tampered, full=True)
    diff = (diff * 255).astype("uint8")

    # Threshold
    thresh = cv2.threshold(diff, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)[1]

    # Contours & bounding boxes
    cnts = imutils.grab_contours(
        cv2.findContours(thresh.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    )
    for c in cnts:
        (x, y, w, h) = cv2.boundingRect(c)
        cv2.rectangle(img_original, (x, y), (x + w, y + h), (0, 0, 255), 2)
        cv2.rectangle(img_tampered, (x, y), (x + w, y + h), (0, 0, 255), 2)

    # Save outputs
    original_out = os.path.join(OUTPUT_FOLDER, "original_result.png")
    tampered_out = os.path.join(OUTPUT_FOLDER, "tampered_result.png")
    diff_out     = os.path.join(OUTPUT_FOLDER, "difference.png")
    thresh_out   = os.path.join(OUTPUT_FOLDER, "threshold.png")

    cv2.imwrite(original_out, img_original)
    cv2.imwrite(tampered_out, img_tampered)
    cv2.imwrite(diff_out, diff)
    cv2.imwrite(thresh_out, thresh)

    # Return base64 images + plain float score
    return JSONResponse({
        "success": True,
        "similarity_score": round(score * 100, 2),   # plain float, no % sign
        "original_result":  image_to_base64(original_out),
        "tampered_result":  image_to_base64(tampered_out),
        "diff_image":       image_to_base64(diff_out),
        "threshold_image":  image_to_base64(thresh_out),
    })

# Run: uvicorn main:app --reload