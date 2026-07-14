import http.server
import json
import csv
import os
import pickle
import numpy as np

class RecommendationHandler(http.server.BaseHTTPRequestHandler):
    model = None
    
    @classmethod
    def load_model(cls):
        model_path = os.path.join(os.path.dirname(__file__), "growth_classifier.pkl")
        if os.path.exists(model_path):
            try:
                with open(model_path, 'rb') as f:
                    cls.model = pickle.load(f)
                print("[AI SERVICE] Machine Learning model loaded successfully.")
            except Exception as e:
                print(f"[AI SERVICE] Error loading model: {e}")
        else:
            print("[AI SERVICE] Warning: growth_classifier.pkl not found. Falling back to rule-based matchmaking.")

    def _send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/recommend':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                
                kategori = data.get('kategori', '')
                jenis_kelamin = data.get('jenis_kelamin', 'N/A')
                usia = int(data.get('usia_bulan', data.get('usia_kandungan', 0)))
                status = data.get('status', '')
                z_score = float(data.get('z_score', 0.0) if data.get('z_score') is not None else 0.0)
                history = data.get('history', [])
                
                print(f"[AI SERVICE] Request: Kategori={kategori}, Gender={jenis_kelamin}, Usia={usia}, Status={status}, Z-Score={z_score}, HistoryCount={len(history)}")
                
                # Analyze trajectory & make ML prediction
                recommendation = self.generate_intelligent_recommendation(kategori, jenis_kelamin, usia, status, z_score, history)
                
                # Send success response
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self._send_cors_headers()
                self.end_headers()
                
                response_data = {
                    'status': 'success',
                    'recommendation': recommendation
                }
                self.wfile.write(json.dumps(response_data).encode('utf-8'))
                
            except Exception as e:
                import traceback
                traceback.print_exc()
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self._send_cors_headers()
                self.end_headers()
                
                response_data = {
                    'status': 'error',
                    'message': str(e)
                }
                self.wfile.write(json.dumps(response_data).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

    def generate_intelligent_recommendation(self, kategori, jenis_kelamin, usia, status, z_score, history):
        # 1. Calculate growth velocities from history if available
        weight_velocity = 0.2  # Default typical monthly gain (kg)
        height_velocity = 1.0  # Default typical monthly gain (cm)
        velocity_text = ""
        
        # Sort history by age_months / age ascending
        parsed_history = []
        for h in history:
            try:
                age_val = int(h.get('usia_bulan', h.get('usia_kandungan_minggu', h.get('usia_bulan', 0))))
                weight_val = float(h.get('berat_badan', 0.0))
                height_val = float(h.get('tinggi_badan', h.get('lila', 0.0)) or 0.0)
                parsed_history.append((age_val, weight_val, height_val))
            except (ValueError, TypeError):
                continue
                
        parsed_history = sorted(parsed_history, key=lambda x: x[0])
        
        if len(parsed_history) >= 2:
            current_pt = parsed_history[-1]
            previous_pt = parsed_history[-2]
            
            age_diff = current_pt[0] - previous_pt[0]
            if age_diff > 0:
                weight_diff = current_pt[1] - previous_pt[1]
                height_diff = current_pt[2] - previous_pt[2]
                
                weight_velocity = weight_diff / age_diff
                height_velocity = height_diff / age_diff
                
                if kategori in ['BB/U', 'BB/TB']:
                    if weight_diff < 0:
                        velocity_text = f"mengalami penurunan berat badan sebesar {abs(weight_diff):.2f} kg"
                    elif weight_diff == 0:
                        velocity_text = "mengalami berat badan mendatar (tidak naik)"
                    else:
                        velocity_text = f"mengalami kenaikan berat badan sebesar {weight_diff:.2f} kg"
                    velocity_text += f" dalam {age_diff} bulan terakhir"
                elif kategori == 'TB/U':
                    velocity_text = f"mengalami pertambahan tinggi sebesar {height_diff:.2f} cm dalam {age_diff} month"
        
        # 2. Encode features for ML model
        gender_code = 2  # Bumil/Other
        if jenis_kelamin.strip().upper() == 'L':
            gender_code = 0
        elif jenis_kelamin.strip().upper() == 'P':
            gender_code = 1
            
        # Predict using model if loaded
        predicted_risk = None
        if self.model is not None:
            try:
                features = np.array([[gender_code, usia, z_score, weight_velocity, height_velocity]])
                predicted_risk = int(self.model.predict(features)[0])
                print(f"[AI SERVICE] ML Model Predicted Risk Code: {predicted_risk}")
            except Exception as e:
                print(f"[AI SERVICE] Model prediction failed: {e}")
                
        # 3. Compile recommendation based on ML prediction and velocities
        labels_map = {
            0: "Optimal / Sehat",
            1: "Risiko Tinggi Gizi Buruk / Wasting",
            2: "Risiko Weight Faltering / Kurang Energi",
            3: "Risiko Stunting / Pendek",
            4: "Risiko KEK / Anemia",
            5: "Kelebihan Berat Badan"
        }
        
        # Build natural language advice
        advice = ""
        if predicted_risk == 0: # Optimal / Sehat
            if kategori == 'LILA' or kategori == 'Hb':
                advice = "Kondisi fisik dan hasil lab Anda dalam batas normal dan sehat. Teruskan pola makan kaya zat besi, kalsium, serta asam folat untuk mendukung kesehatan janin."
            else:
                advice = f"Pertumbuhan anak terpantau optimal dan sehat. {velocity_text.capitalize() if velocity_text else 'Kenaikan berat badan bulanan stabil'}. Teruskan pemberian MPASI kaya zat besi dan protein hewani (seperti telur/ikan) serta pantau terus di Posyandu."
        elif predicted_risk == 1: # Risiko Tinggi Gizi Buruk / Wasting
            advice = f"Perhatian: Hasil evaluasi menunjukkan adanya penurunan berat badan secara drastis ({velocity_text}). Model AI mendeteksi risiko tinggi Wasting/Gizi Buruk. Sangat disarankan untuk segera membawa anak ke Puskesmas atau dokter anak guna mendapatkan penanganan medis khusus."
        elif predicted_risk == 2: # Risiko Weight Faltering / Kurang Energi
            advice = f"Hasil analisis historis mendeteksi kecenderungan pertumbuhan melambat ({velocity_text}). Anak berisiko mengalami *Weight Faltering* (berat badan tidak naik adekuat). Tingkatkan kalori MPASI dengan menambahkan lemak sehat (seperti minyak kelapa/mentega) dan konsultasikan dengan Bidan."
        elif predicted_risk == 3: # Risiko Stunting / Pendek
            advice = f"Tinggi badan anak saat ini berada di bawah kurva standar WHO untuk usianya (risiko stunting). Prioritaskan asupan protein hewani tinggi setiap hari (seperti susu, telur, dan ikan) untuk menstimulasi hormon pertumbuhan, serta pastikan imunisasi anak lengkap."
        elif predicted_risk == 4: # Risiko KEK / Anemia
            advice = "Kadar Hb atau ukuran LILA Anda berada di bawah batas normal kehamilan (indikasi KEK/Anemia). Wajib berkonsultasi dengan Bidan di Puskesmas, rutin meminum Tablet Tambah Darah (TTD), dan mengonsumsi makanan tambahan (PMT) Ibu hamil."
        elif predicted_risk == 5: # Kelebihan Berat Badan
            advice = "Berat badan anak terpantau berada di atas kurva normal (risiko obesitas). Hindari memberikan makanan/minuman manis dengan kadar gula tinggi, perbanyak porsi buah/sayur, dan dorong anak untuk lebih aktif bergerak."
        else:
            # Fallback to rule-based dataset matchmaking (from generate_dataset.py)
            advice = self.find_fallback_csv_recommendation(kategori, jenis_kelamin, usia, status)
            
        return advice

    def find_fallback_csv_recommendation(self, kategori, jenis_kelamin, usia, status):
        dataset_file = os.path.join(os.path.dirname(__file__), "posyandu_dataset.csv")
        if not os.path.exists(dataset_file):
            return "Pemeriksaan tercatat. Tetap jaga pola makan bergizi seimbang dan lakukan kontrol rutin."
            
        rows = []
        with open(dataset_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for r in reader:
                rows.append(r)
                
        for r in rows:
            r['usia_min'] = int(r['usia_min'])
            r['usia_max'] = int(r['usia_max'])

        category_matches = [r for r in rows if r['kategori'].strip().lower() == kategori.strip().lower()]
        if not category_matches:
            return "Pemeriksaan berhasil dicatat. Selalu pantau tumbuh kembang si kecil."

        gender_matches = [r for r in category_matches if r['jenis_kelamin'].strip().upper() == jenis_kelamin.strip().upper() or r['jenis_kelamin'] == 'N/A']
        if not gender_matches:
            gender_matches = category_matches

        status_lower = status.strip().lower()
        if 'severely stunted' in status_lower or 'sangat pendek' in status_lower or 'sangat stunting' in status_lower:
            target_status = 'sangat pendek'
        elif 'stunted' in status_lower or 'pendek' in status_lower or 'stunting' in status_lower:
            target_status = 'pendek'
        elif 'severely underweight' in status_lower or 'sangat kurang' in status_lower or 'gizi buruk' in status_lower:
            target_status = 'sangat kurang'
        elif 'underweight' in status_lower or 'gizi kurang' in status_lower or 'kurang' in status_lower:
            target_status = 'kurang'
        elif 'normal' in status_lower:
            target_status = 'normal'
        elif 'overweight' in status_lower or 'lebih' in status_lower or 'obesitas' in status_lower:
            target_status = 'risiko lebih'
        elif 'kek' in status_lower or 'kurang energi kronis' in status_lower:
            target_status = 'risiko kek'
        elif 'anemia' in status_lower:
            target_status = 'anemia'
        else:
            target_status = status_lower

        status_matches = [r for r in gender_matches if r['status'].strip().lower() == target_status]
        if not status_matches:
            status_matches = gender_matches

        age_matches = [r for r in status_matches if r['usia_min'] <= usia <= r['usia_max']]
        if age_matches:
            return age_matches[0]['rekomendasi']

        best_match = None
        min_dist = float('inf')
        for r in status_matches:
            dist = min(abs(usia - r['usia_min']), abs(usia - r['usia_max']))
            if dist < min_dist:
                min_dist = dist
                best_match = r

        if best_match:
            return best_match['rekomendasi']

        return "Pemeriksaan tersimpan. Tetap konsultasikan dengan Bidan di Posyandu terdekat."

def run(port=5005):
    RecommendationHandler.load_model()
    server_address = ('', port)
    httpd = http.server.HTTPServer(server_address, RecommendationHandler)
    print(f"Python Posyandu AI Service running on port {port}...")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
        httpd.server_close()

if __name__ == '__main__':
    run()
