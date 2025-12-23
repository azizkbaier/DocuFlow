from fastapi import FastAPI, UploadFile, File
import torch
import timm
from torchvision import transforms
from PIL import Image
import io

app = FastAPI()

# CONFIG
MODEL_PATH = "best_mobilenetv3.pth"
IMG_SIZE = 256
CLASSES = ["cheque", "facture", "recu_paiement"]

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
])

model = timm.create_model(
    "mobilenetv3_large_100",
    pretrained=False,
    num_classes=len(CLASSES)
)

model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model = model.to(device)
model.eval()

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    img = transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        outputs = model(img)
        probs = torch.softmax(outputs, dim=1)
        conf, pred = torch.max(probs, dim=1)

    return {
        "type": CLASSES[pred.item()],
        "confidence": round(float(conf) * 100, 2)
    }
