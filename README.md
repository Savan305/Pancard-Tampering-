# 🛡️ PAN Card Tampering Detection

A full-stack AI/ML project that detects tampering in PAN card images using Structural Similarity Index (SSIM), OpenCV, and FastAPI.

---

# 🚀 Live Demo
https://pancard-tampering-o3jc.onrender.com

---

# 📌 Features

* Upload original and tampered PAN card images
* Detect image manipulation using SSIM
* Highlight changed regions with bounding boxes
* Generate:

  * Difference image
  * Threshold image
  * Tampered result image
* FastAPI backend
* Responsive frontend using HTML/CSS/JavaScript
* REST API support
* Swagger UI integration

---

# 🛠️ Tech Stack

## Backend

* FastAPI
* OpenCV
* Scikit-image
* NumPy
* Pillow
* Imutils

## Frontend

* HTML
* CSS
* JavaScript

## Deployment

* Render
* GitHub

---

# 📂 Project Structure

```bash
PANCARDTAMPERING/
│
├── static/
│   ├── style.css
│   └── script.js
│
├── templates/
│   └── index.html
│
├── uploads/
├── outputs/
│
├── app.py
├── requirements.txt
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
```

## Move to Project Directory

```bash
cd PANCARDTAMPERING
```

## Create Virtual Environment

```bash
python -m venv venv
```

## Activate Environment

### Windows

```bash
venv\Scripts\activate
```

### Linux/Mac

```bash
source venv/bin/activate
```

---

# 📦 Install Dependencies

```bash
pip install -r requirements.txt
```

---

# ▶️ Run Application

```bash
uvicorn app:app --reload
```

---

# 🌐 Open in Browser

```bash
http://127.0.0.1:8000
```

---

# 🧠 How It Works

1. User uploads:

   * Original PAN card
   * Tampered PAN card

2. Images are:

   * Resized
   * Converted to grayscale

3. SSIM algorithm compares image similarity

4. OpenCV detects changed regions

5. Bounding boxes highlight tampered areas

---

# 📸 Output

The system generates:

* Original Result Image
* Tampered Result Image
* Difference Image
* Threshold Image

---

# 📈 Similarity Score Meaning

| Score Range | Meaning                  |
| ----------- | ------------------------ |
| 90% - 100%  | Almost identical         |
| 70% - 90%   | Minor changes            |
| 50% - 70%   | Moderate differences     |
| Below 50%   | Heavy tampering detected |

---

# 🔥 Future Improvements

* OCR-based PAN text verification
* Face matching
* Deep learning forgery detection
* Aadhaar card verification
* Database integration
* User authentication

---

# 👨‍💻 Author

Savan Patel

---

# ⭐ Support

If you like this project, give it a ⭐ on GitHub.
