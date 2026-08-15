import re

file_path = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\predict.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace mock outcomes
content = content.replace("'Normal', 'Glioma', 'Meningioma', 'Pituitary Tumor', 'Normal'", "'gmb 1', 'gmb 2', 'gmb 3', 'gmb 4', 'gmb 1'")
content = content.replace("expectedPrediction: 'Glioma'", "expectedPrediction: 'gmb 1'")
content = content.replace("expectedPrediction: 'Meningioma'", "expectedPrediction: 'gmb 2'")
content = content.replace("expectedPrediction: 'Pituitary Tumor'", "expectedPrediction: 'gmb 3'")
content = content.replace("expectedPrediction: 'Normal'", "expectedPrediction: 'gmb 4'")

content = content.replace("name: 'MRI Pasien A (Glioma)'", "name: 'Data (gmb 1)'")
content = content.replace("name: 'MRI Pasien B (Meningioma)'", "name: 'Data (gmb 2)'")
content = content.replace("name: 'MRI Pasien C (Pituitary)'", "name: 'Data (gmb 3)'")
content = content.replace("name: 'MRI Pasien D (Normal)'", "name: 'Data (gmb 4)'")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Updated predict mock data')
