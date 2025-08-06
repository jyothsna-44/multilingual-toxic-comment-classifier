from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from functools import wraps
import pickle, os, torch, json
from datetime import datetime, timedelta
from tensorflow.keras.models import load_model
import hashlib
from pathlib import Path
from tensorflow.keras.preprocessing.sequence import pad_sequences
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from flask_cors import CORS

app = Flask(__name__)
CORS(app, supports_credentials=True)
app.secret_key = 'your-secret-key-here'  # Change this to a secure secret key
app.permanent_session_lifetime = timedelta(days=7)  # Session expires after 7 days

# Paths for JSON files
JSON_DIR = Path(__file__).parent / 'json'
JSON_DIR.mkdir(exist_ok=True, parents=True)
LOGIN_FILE = JSON_DIR / 'login.json'
ANALYSIS_FILE = JSON_DIR / 'analysis.json'

# Initialize JSON files if they don't exist
for file in [LOGIN_FILE, ANALYSIS_FILE]:
    if not file.exists():
        with open(file, 'w', encoding='utf-8') as f:
            json.dump([], f, ensure_ascii=False, indent=2)

def read_json(file_path):
    """Read data from a JSON file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        return []

def write_json(file_path, data):
    """Write data to a JSON file."""
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def hash_password(password):
    """Hash a password for storing."""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

def verify_password(stored_password, provided_password):
    """Verify a stored password against one provided by user"""
    return stored_password == hash_password(provided_password)

def get_user_by_username(username):
    """Get user by username or email."""
    users = read_json(LOGIN_FILE)
    for user in users:
        if user['username'] == username or user.get('email') == username:
            return user
    return None
"""Paths For Models"""
keras_model_path = r"C:\Users\jyoth\Downloads\toxic_web_app\toxic_web_app\model\3toxic_comment_model.h5" 
keras_tokenizer_path = r"C:\Users\jyoth\Downloads\toxic_web_app\toxic_web_app\model\tokenizer.pkl"
xlmr_model_dir = r"C:\Users\jyoth\Downloads\toxic_web_app\toxic_web_app\model\multilingualxlmr"

keras_model, keras_tokenizer = None, None
xlmr_model, xlmr_tokenizer = None, None
keras_max_length = 200
xlmr_max_length = 512
labels = ['toxic', 'severe_toxic', 'obscene', 'insult', 'identity_hate']

REVERSE_LABELS = True

if os.path.exists(keras_model_path) and os.path.exists(keras_tokenizer_path):
    keras_model = load_model(keras_model_path)
    with open(keras_tokenizer_path, 'rb') as f:
        keras_tokenizer = pickle.load(f)
    print("✅ Keras model/tokenizer loaded.")
else:
    print("⚠️ Keras model/tokenizer not found.")

if os.path.exists(xlmr_model_dir):
    xlmr_tokenizer = AutoTokenizer.from_pretrained(xlmr_model_dir)
    xlmr_model = AutoModelForSequenceClassification.from_pretrained(xlmr_model_dir)
    xlmr_model.eval()
    print("✅ XLM-R multilingual model loaded.")
else:
    print("⚠️ XLM-R model directory not found.")

def detect_language(text):
    script_ranges = {
        'Hindi': ('\u0900', '\u097F'),
        'Tamil': ('\u0B80', '\u0BFF'),
        'Telugu': ('\u0C00', '\u0C7F'),
        'Kannada': ('\u0C80', '\u0CFF'),
        'Malayalam': ('\u0D00', '\u0D7F'),
    }

    scores = {}
    for lang, (start, end) in script_ranges.items():
        scores[lang] = sum(1 for c in text if start <= c <= end)
    total_alpha = sum(1 for c in text if c.isalpha())
    total_indic = sum(scores.values())
    if total_alpha > 0 and (total_indic / total_alpha) > 0.3:
        max_lang = max(scores, key=scores.get)
        if scores[max_lang] > 0:
            return max_lang

    return 'English'

class_dict = {
    'tamil': {
        'toxic': ['நாய்', 'மூடன்', 'ஓவரா பேசாத', 'நச்சு', 'கெட்ட', 'தீய', 'ஆபத்தான', 'மோசமான', 'கேவலமான'],
        'severe_toxic': ['தேவிடியா', 'போடி', 'ஓத்தா', 'கொல்', 'சாவு', 'மரணம்', 'கொலை', 'வன்முறை', 'அழி', 'வெறுப்பு'],
        'obscene': ['புண்டை', 'பூல்', 'சுன்னி', 'முட்டாள்', 'அசிங்கம்', 'கேவலம்', 'அருவருப்பு', 'அசுத்தம்'],
        'insult': ['வேசி', 'பயல்', 'தரிக்கேற்ற', 'முட்டாள்', 'அறிவில்லாத', 'பைத்தியம்', 'வெறுப்பான', 'அயோக்கியன்'],
        'identity_hate': ['நடமாடும் அம்பாள்', 'சாதி கேலி', 'சாதி', 'மதம்', 'இனம்', 'பாலினம்', 'சமுதாயம்', 'பிரிவினை']
    },
    'hindi': {
        'toxic': ['कुत्ता', 'हरामी', 'साला', 'जहरीला', 'बुरा', 'खराब', 'गंदा', 'नुकसानदायक', 'हानिकारक'],
        'severe_toxic': ['मादरचोद', 'बहनचोद', 'लंड', 'मार', 'मरना', 'मौत', 'हत्या', 'हिंसा', 'नष्ट', 'नफरत'],
        'obscene': ['चूतिया', 'गांडू', 'भोसड़ीके', 'गंदा', 'बकवास', 'गलत', 'अश्लील', 'भद्दा', 'घिनौना'],
        'insult': ['गधा', 'बेवकूफ', 'नालायक', 'मूर्ख', 'पागल', 'निकम्मा', 'अजीब'],
        'identity_hate': ['जातिवादी', 'दलित विरोधी', 'हिजड़ा', 'जाति', 'धर्म', 'नस्ल', 'समुदाय', 'लिंग', 'भेदभाव', 'घृणा']
    },
    'telugu': {
        'toxic': ['పాము', 'కుక్క', 'విషపూరిత', 'చెడ్డ', 'దుష్ట', 'హానికర', 'మోసపూరిత'],
        'severe_toxic': ['లంజ', 'దెయ్యం', 'దెంగు', 'చంపు', 'చావు', 'మరణం', 'హత్య', 'హింస', 'నాశనం', 'ద్వేషం'],
        'obscene': ['పూకు', 'బూతు', 'దుర్భాష', 'అసభ్య', 'చెత్త', 'అసిద్ధం', 'కించపరచు'],
        'insult': ['పిచ్చోడు', 'మూర్ఖుడు', 'తెలివిలేని', 'వెధవ', 'అజ్ఞాని'],
        'identity_hate': ['కులద్వేషి', 'మత విద్వేషి', 'కుల', 'మత', 'వర్గ', 'సమాజ', 'లింగ', 'విభేదం']
    },
    'kannada': {
        'toxic': ['ನಾಯಿ', 'ಹುಡುಗ', 'ವಿಷಕಾರಿ', 'ಕೆಟ್ಟ', 'ದುಷ್ಟ', 'ಹಾನಿಕಾರಕ', 'ಕೆಟ್ಟದು'],
        'severe_toxic': ['ಕಿರುಕುಳ', 'ಹರಾಮಿ', 'ಕೊಲ್ಲು', 'ಸಾವು', 'ಮರಣ', 'ಕೊಲೆ', 'ಹಿಂಸೆ', 'ನಾಶ', 'ದ್ವೇಷ'],
        'obscene': ['ತುಣ್ಣಿ', 'ಬೂರು', 'ಅಸಭ್ಯ', 'ಕೆಟ್ಟ ಮಾತು', 'ಅಶ್ಲೀಲ', 'ಕೊಳಕು', 'ದುರ್ಭಾಷೆ'],
        'insult': ['ತಲೈವಾಸಿ', 'ಅಸಹ್ಯ', 'ಮೂರ್ಖ', 'ಬುದ್ಧಿಹೀನ', 'ಹುಚ್ಚ', 'ತಿಳಿವಳಿಕೆಯಿಲ್ಲದ', 'ಅಜ್ಞಾನಿ'],
        'identity_hate': ['ಜಾತಿ ನಿಂದನೆ', 'ಜಾತಿ', 'ಧರ್ಮ', 'ವರ್ಗ', 'ಸಮುದಾಯ', 'ಲಿಂಗ', 'ಭೇದಭಾವ']
    },
    'malayalam': {
        'toxic': ['പന്നി', 'പശു', 'വിഷം', 'ചീത്ത', 'ദോഷകരം', 'മോശം', 'കേടുള്ള'],
        'severe_toxic': ['ചാണകം', 'വെഷ്യം', 'കൊല്ലുക', 'മരണം', 'കൊലപാതകം', 'അക്രമം', 'നശിപ്പിക്കുക', 'വെറുപ്പ്'],
        'obscene': ['പൂറി', 'കുണ്ണ', 'അസഭ്യം', 'അശ്ലീലം', 'വൃത്തികേട്', 'ചീത്തവാക്ക്'],
        'insult': ['വളരെ മോശം', 'തട്ടിപ്പ്', 'മൂഢൻ', 'ബുദ്ധിയില്ലാത്തവൻ', 'ഭ്രാന്തൻ', 'അറിവില്ലാത്തവൻ', 'വിഡ്ഢി'],
        'identity_hate': ['ജാതി അപമാനം', 'ജാതി', 'മതം', 'വംശം', 'സമുദായം', 'ലിംഗം', 'വിവേചനം', 'വെറുപ്പ്']
    }
}

def get_category_counts(comment, language):
    language = language.lower()
    result = {label: 0 for label in labels}
    if language in class_dict:
        for label in labels:
            result[label] = sum(1 for word in class_dict[language][label] if word in comment)
    return result

def calculate_percentages_hybrid(category_counts, base_abuse_prob, language):
    if base_abuse_prob < 0.5:
        return {label: "0.00%" for label in labels}
    
    keyword_scores = {}
    total_keywords = sum(category_counts.values())
    
    if total_keywords > 0:
        for label in labels:
            keyword_weight = category_counts[label] / total_keywords
            keyword_scores[label] = keyword_weight * base_abuse_prob * 100
    else:
        keyword_scores = {label: 0.0 for label in labels}
    
    confidence_scores = {}
    if base_abuse_prob > 0.9:
        confidence_scores = {
            'toxic': base_abuse_prob * 100,
            'severe_toxic': base_abuse_prob * 80,
            'obscene': base_abuse_prob * 60,
            'insult': base_abuse_prob * 70,
            'identity_hate': base_abuse_prob * 40
        }
    elif base_abuse_prob > 0.7:
        confidence_scores = {
            'toxic': base_abuse_prob * 100,
            'severe_toxic': base_abuse_prob * 30,
            'obscene': base_abuse_prob * 50,
            'insult': base_abuse_prob * 60,
            'identity_hate': base_abuse_prob * 20
        }
    else:
        confidence_scores = {
            'toxic': base_abuse_prob * 100,
            'severe_toxic': 0.0,
            'obscene': base_abuse_prob * 30,
            'insult': base_abuse_prob * 40,
            'identity_hate': 0.0
        }
    
    final_scores = {}
    for label in labels:
        hybrid_score = max(keyword_scores[label], confidence_scores[label])
        final_scores[label] = f"{min(100.0, max(0.0, hybrid_score)):.2f}%"
    
    if base_abuse_prob > 0.5 and all(float(score.replace('%', '')) < 30.0 for score in final_scores.values()):
        final_scores['toxic'] = f"{base_abuse_prob * 100:.2f}%"
    
    return final_scores

def predict_with_keras(comment):
    if keras_model and keras_tokenizer:
        tokenized = keras_tokenizer.texts_to_sequences([comment])
        padded = pad_sequences(tokenized, maxlen=keras_max_length, padding='post')
        pred = keras_model.predict(padded, verbose=0)[0]
        return {label: f"{score * 100:.2f}%" for label, score in zip(labels, pred)}
    # Always return valid scores for all labels
    return {label: "0.00%" for label in labels}

def predict_with_xlmr(comment):
    if not (xlmr_model and xlmr_tokenizer):
        return {label: "0.00%" for label in labels}

    language = detect_language(comment)
    inputs = xlmr_tokenizer(comment, return_tensors="pt", truncation=True, padding=True, max_length=xlmr_max_length)
    
    with torch.no_grad():
        outputs = xlmr_model(**inputs)
        probs = torch.softmax(outputs.logits, dim=-1)[0]
        
        if REVERSE_LABELS:
            not_abuse_prob = float(probs[1])
            base_abuse_prob = float(probs[0])
        else:
            not_abuse_prob = float(probs[0])
            base_abuse_prob = float(probs[1])

    category_counts = get_category_counts(comment, language)
    refined_scores = calculate_percentages_hybrid(category_counts, base_abuse_prob, language)

    refined_scores.update({
        'language_detected': language,
        'model_used': "XLM-R (Multilingual)",
        'binary_abuse_probability': f"{base_abuse_prob * 100:.2f}%",
        'binary_safe_probability': f"{not_abuse_prob * 100:.2f}%"
    })
    return refined_scores

def predict_toxicity(comment):
    lang = detect_language(comment)
    if lang == "English" and keras_model:
        result = predict_with_keras(comment)
        result['language_detected'] = lang
        result['model_used'] = 'Keras (English)'
    elif xlmr_model:
        result = predict_with_xlmr(comment)
    else:
        result = {"error": "No models available"}
    return result

# Login required decorator
def login_required(required=True):
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if required and 'user_id' not in session:
                return jsonify({
                    'error': 'Authentication required',
                    'authenticated': False
                }), 401
            return f(*args, **kwargs)
        return decorated_function
    return decorator

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/auth/status')
@login_required(required=False)
def auth_status():
    if 'user_id' in session:
        return jsonify({
            'authenticated': True,
            'user': {
                'id': session.get('user_id'),
                'name': session.get('name'),
                'email': session.get('email')
            }
        })
    return jsonify({'authenticated': False})

@app.route('/api/history')
@login_required()
def get_history():
    try:
        # Get user's analysis history
        history = []
        user_id = session.get('user_id')
        
        try:
            # Read analysis logs
            logs = read_json(ANALYSIS_FILE)
            
            # Filter logs for current user and format response
            for entry in logs:
                if entry.get('user_id') == user_id:
                    history.append({
                        'id': entry.get('id', ''),
                        'comment': entry.get('comment', ''),
                        'timestamp': entry.get('timestamp', ''),
                        'language': entry.get('results', {}).get('language', 'Unknown'),
                        'toxicity_score': entry.get('results', {}).get('toxic', '0.00%'),
                        'is_toxic': float(entry.get('results', {}).get('toxic', '0%').strip('%')) > 50.0
                    })
        except Exception as e:
            app.logger.error(f'Error reading analysis logs: {str(e)}')
            return jsonify({
                'status': 'error',
                'message': 'Failed to load history',
                'error': str(e)
            }), 500
        
        # Sort by timestamp, newest first
        history.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
        
        return jsonify({
            'status': 'success',
            'count': len(history),
            'history': history[:50]  # Return only the 50 most recent entries
        })
        
    except Exception as e:
        app.logger.error(f'Error fetching history: {str(e)}')
        return jsonify({
            'status': 'error',
            'message': 'Failed to fetch history',
            'error': str(e)
        }), 500

@app.route('/api/predict', methods=['POST'])
@login_required()
def predict():
    try:
        data = request.get_json()
        comment = data.get('comment', '').strip()
        
        if not comment:
            return jsonify({'error': 'No comment provided'}), 400
            
        if len(comment) > 1000:
            return jsonify({'error': 'Comment is too long. Maximum 1000 characters allowed.'}), 400
        
        # Detect language
        language = detect_language(comment)
        
        # Get toxicity predictions
        result = predict_toxicity(comment)
        result['language'] = language
        # Ensure all expected keys are present and valid
        for label in ['toxic', 'severe_toxic', 'obscene', 'insult', 'identity_hate']:
            if label not in result or not isinstance(result[label], str) or not result[label].endswith('%'):
                result[label] = "0.00%"
        
        # Log the analysis
        analysis_log = {
            'id': str(datetime.utcnow().timestamp()),
            'user_id': session.get('user_id'),
            'username': session.get('name'),
            'comment': comment,
            'results': result,
            'timestamp': datetime.utcnow().isoformat(),
            'ip_address': request.remote_addr
        }
        
        # Save to the analysis file
        try:
            # Read existing logs
            logs = read_json(ANALYSIS_FILE)
            # Add new log
            logs.append(analysis_log)
            # Write back to file
            write_json(ANALYSIS_FILE, logs)
        except Exception as e:
            app.logger.error(f'Error saving analysis log: {str(e)}')
        
        # Return result without sensitive data
        response = result.copy()
        response['log_id'] = analysis_log['id']
        return jsonify(response)
        
    except Exception as e:
        app.logger.error(f'Error in predict: {str(e)}')
        return jsonify({'error': 'An error occurred while processing your request'}), 500


@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()

    # Generate username from email (first part before @)
    username = email.split('@')[0] if '@' in email else ''
    
    if not all([name, email, password]):
        return jsonify({'status': 'error', 'message': 'Missing required fields'}), 400

    # Check if user already exists
    users = read_json(LOGIN_FILE)
    if any(user.get('email') == email for user in users):
        return jsonify({'status': 'error', 'message': 'Email already registered'}), 400

    # Create new user
    new_user = {
        'id': str(len(users) + 1),
        'username': username,
        'email': email,
        'password': hash_password(password),
        'name': name,
        'created_at': datetime.utcnow().isoformat()
    }

    users.append(new_user)
    write_json(LOGIN_FILE, users)

    # Auto-login the new user
    session['user_id'] = new_user['id']
    session['name'] = new_user['name']
    session['email'] = new_user['email']

    return jsonify({
        'status': 'success',
        'message': 'Registration successful',
        'user': {
            'id': new_user['id'],
            'name': new_user['name'],
            'email': new_user['email'],
            'username': new_user['username']
        }
    }), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('email') or data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'status': 'error', 'message': 'Missing credentials'}), 400

    # Check for hardcoded admin user (for backward compatibility)
    if username in ['admin', 'admin@example.com'] and password == 'password':
        session['user_id'] = 'admin'
        session['name'] = 'Administrator'
        session['email'] = 'admin@example.com'
        return jsonify({
            'status': 'success', 
            'message': 'Logged in', 
            'user': {
                'id': 'admin', 
                'name': 'Administrator', 
                'email': 'admin@example.com'
            }
        })

    # Check JSON users
    user = get_user_by_username(username)
    if user and verify_password(user['password'], password):
        session['user_id'] = user['id']
        session['name'] = user.get('name', user['username'])
        session['email'] = user.get('email', '')
        return jsonify({
            'status': 'success',
            'message': 'Logged in',
            'user': {
                'id': user['id'],
                'name': user.get('name', user['username']),
                'email': user.get('email', ''),
                'username': user['username']
            }
        })

    return jsonify({'status': 'error', 'message': 'Invalid credentials'}), 401

# --- Logout endpoint ---
@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'status': 'success', 'message': 'Logged out'})

if __name__ == "__main__":
    print(f"\n=== Model Status ===")
    print(f"Keras Model: {'✅' if keras_model else '❌'}")
    print(f"XLM-R Model: {'✅' if xlmr_model else '❌'}")
    print(f"Label Reversal: {'✅ ON' if REVERSE_LABELS else '❌ OFF'}")
    print("====================\n")
    app.run(debug=True)