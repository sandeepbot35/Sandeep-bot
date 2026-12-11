from flask import Flask, request, jsonify
import os, requests

app = Flask(__name__)

TOKEN = os.environ.get("WHATSAPP_TOKEN")
PHONE_ID = os.environ.get("WHATSAPP_PHONE_ID")
VERIFY_TOKEN = os.environ.get("VERIFY_TOKEN", "sandeep123")

def send_msg(to, text):
    url = f"https://graph.facebook.com/v21.0/{PHONE_ID}/messages"
    headers = {"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"}
    data = {"messaging_product": "whatsapp", "to": to, "type": "text", "text": {"body": text}}
    requests.post(url, headers=headers, json=data)

def get_reply(msg):
    m = msg.lower().strip()
    # Greeting
    if any(x in m for x in ["hi", "hello", "hey", "ayubowan", "halo"]):
        return "Ayubowan! 🙏 Sandeep Bot ta welcome!\n\nMokakda one?\n1️⃣ Price list\n2️⃣ Order karanna\n3️⃣ Delivery gana\n\nNumber eka ewapan, nathnam kiyapan."
    # How are you
    if any(x in m for x in ["kohomada", "how are you", "kmda", "mokada karanne"]):
        return "Mama hondin inne! 😎 Oyata kohomada? Mokakda one kiyapan, mama help karannam."
    # Price
    if any(x in m for x in ["price", "ganan", "kiyada", "mila", "t shirt", "tshirt", "shirt"]):
        return "👕 Price List:\n\n• T-Shirt - Rs. 1,500\n• Shirt - Rs. 2,500\n• Denim - Rs. 3,500\n\nOrder karanna 'order' kiyala ewapan."
    # Order
    if any(x in m for x in ["order", "ganna", "buy", "genna"]):
        return "Super! 🛒 Order karanna:\n\nItem eka + Size eka + Name eka ewapan.\nEx: T-Shirt L, Sandeep, Divulapitiya"
    # Delivery
    if any(x in m for x in ["delivery", "deliver", "ewanna", "enawa", "kawadda"]):
        return "🚚 Delivery - Divulapitiya awata free!\nAnith patthata Rs. 350/-\nDawas 2-3 athulata labenawa."
    # Thanks
    if any(x in m for x in ["thanks", "thank", "stuti", "tnx"]):
        return "Welcome machan! ❤️ Thawa monahari one nam kiyapan."
    # Numbers 1,2,3
    if m == "1":
        return "👕 Price List:\n• T-Shirt - Rs. 1,500\n• Shirt - Rs. 2,500\n• Denim
