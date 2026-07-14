import http.server
import json
import csv
import os

class RecommendationHandler(http.server.BaseHTTPRequestHandler):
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
                
                print(f"[AI SERVICE] Received request: Kategori={kategori}, Gender={jenis_kelamin}, Usia={usia}, Status={status}")
                
                recommendation = self.find_recommendation(kategori, jenis_kelamin, usia, status)
                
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
                # Handle error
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

    def find_recommendation(self, kategori, jenis_kelamin, usia, status):
        dataset_file = os.path.join(os.path.dirname(__file__), "posyandu_dataset.csv")
        
        if not os.path.exists(dataset_file):
            return "Dataset posyandu tidak ditemukan. Silakan jalankan generate_dataset.py terlebih dahulu."
            
        rows = []
        with open(dataset_file, mode="r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for r in reader:
                rows.append(r)
                
        # Normalize fields
        for r in rows:
            r['usia_min'] = int(r['usia_min'])
            r['usia_max'] = int(r['usia_max'])

        # 1. Filter by category
        category_matches = [r for r in rows if r['kategori'].strip().lower() == kategori.strip().lower()]
        if not category_matches:
            return "Kategori pemeriksaan tidak dikenali. Pastikan asupan makanan anak bergizi seimbang."

        # 2. Filter by gender (fallback to N/A)
        gender_matches = [r for r in category_matches if r['jenis_kelamin'].strip().upper() == jenis_kelamin.strip().upper() or r['jenis_kelamin'] == 'N/A']
        if not gender_matches:
            gender_matches = category_matches

        # 3. Normalize status string to map database categories to dataset status
        status_lower = status.strip().lower()
        
        # Mapping status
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

        # 4. Filter by age range
        age_matches = [r for r in status_matches if r['usia_min'] <= usia <= r['usia_max']]
        if age_matches:
            return age_matches[0]['rekomendasi']

        # Fallback to closest age range
        best_match = None
        min_dist = float('inf')
        for r in status_matches:
            dist = min(abs(usia - r['usia_min']), abs(usia - r['usia_max']))
            if dist < min_dist:
                min_dist = dist
                best_match = r

        if best_match:
            return best_match['rekomendasi']

        return "Data pengukuran terarsip. Tetap konsultasikan berkala dengan Bidan atau Posyandu terdekat."

def run(port=5005):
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
