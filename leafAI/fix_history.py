import re

file_path = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\history.tsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace recommendations logic
old_recommendations = r"""    const recommendations = \{.*?    \};\n"""
new_recommendations = r"""    const recommendations: Record<string, string> = {
        'gmb 1': 'Glioma adalah tumor otak ganas yang berasal dari sel glial. Pasien disarankan untuk segera dirujuk ke spesialis onkologi saraf.',
        'gmb 2': 'Meningioma biasanya adalah tumor jinak yang berkembang di selaput otak. Disarankan konsultasi dengan ahli bedah saraf.',
        'gmb 3': 'Tumor Pituitari terletak di dasar otak dan memengaruhi hormon tubuh. Disarankan untuk merujuk pasien ke ahli endokrinologi.',
        'gmb 4': 'Tidak terdeteksi adanya pertumbuhan tumor atau kelainan pada Central Nervous System (CNS) berdasarkan pemindaian ini.',
    };
    const getRecommendation = (prediction: string) => {
        if (recommendations[prediction]) return recommendations[prediction];
        return 'Berdasarkan klasifikasi citra, terdeteksi pola yang sesuai dengan kategori ' + prediction + '. Disarankan untuk melakukan konsultasi lanjutan dengan dokter spesialis.';
    };\n"""

content = re.sub(r"    const recommendations = \{.*?\n    \};\n", new_recommendations, content, flags=re.DOTALL)

# Replace textColors in Dialog
content = content.replace("textColors[selectedItem.prediction]", "CATEGORY_TEXT_COLORS[selectedItem.prediction]")
content = content.replace("textColors[itemToDelete.prediction]", "CATEGORY_TEXT_COLORS[itemToDelete.prediction]")
content = content.replace("recommendations[selectedItem.prediction]", "getRecommendation(selectedItem.prediction)")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Fixed history.tsx')
