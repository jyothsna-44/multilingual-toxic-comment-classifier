# ToxiScan - Multilingual Toxic Comments Classifier

A web application that detects toxic content in comments using machine learning.

## ✨ Features

- Real-time toxicity detection
- Supports multiple languages (English, Hindi, Tamil, Telugu, Kannada, Malayalam)
- User authentication (login/register)
- Responsive design for all devices
- Copy and share analysis results

## 🛠️ Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/jyothsna-44/multilingual-toxic-comment-classifier
   cd multilingual-toxic-comment-classifier
   ```

2. Create and activate virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

4. Download the pre-trained models:
   - Place your Keras model and tokenizer in `toxic_web_app/model/`
   - Place the XLM-RoBERTa model in `toxic_web_app/model/multilingualxlmr/`

## 🚀 Quick Start

1. Create a `.env` file:
   ```
   FLASK_APP=toxic_web_app
   FLASK_ENV=development
   SECRET_KEY=your-secret-key
   ```

2. Run the app:
   ```bash
   flask run or python app.py
   ```

3. Open http://localhost:5000 in your browser

## 📁 Project Structure

```
toxic_web_app/
├── static/      # CSS/JS files
├── templates/   # HTML templates
├── model/       # ML models
├── app.py       # Main application
└── README.md

```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request


