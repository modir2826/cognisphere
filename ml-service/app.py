from flask import Flask, request, jsonify
from flask_cors import CORS
from predict import predict_cognitive_state, load_models

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:5000"}})

# Load models on startup
load_models()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'models_loaded': True # Assuming successful load if we get here
    })

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    snapshot = data.get('snapshot')
    model_type = data.get('model', 'rf')
    
    if not snapshot:
        return jsonify({'error': 'snapshot object missing from request body'}), 400
        
    try:
        result = predict_cognitive_state(snapshot, model_type)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict-batch', methods=['POST'])
def predict_batch():
    data = request.json
    snapshots = data.get('snapshots')
    model_type = data.get('model', 'rf')
    
    if not snapshots or not isinstance(snapshots, list):
        return jsonify({'error': 'snapshots array missing from request body'}), 400
        
    try:
        results = [predict_cognitive_state(snap, model_type) for snap in snapshots]
        return jsonify({'predictions': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=8000)
