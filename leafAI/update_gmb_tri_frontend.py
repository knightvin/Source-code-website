import re

# Update utils.ts
file_path_utils = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\lib\\utils.ts'
with open(file_path_utils, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('Array.from({length: 11}, (_, i) => "gmb " + (i + 1));', '[...Array.from({length: 11}, (_, i) => "gmb " + (i + 1)), "gmb tri"];')

content = content.replace("'gmb 11': 'bg-indigo-500 dark:bg-indigo-600',", "'gmb 11': 'bg-indigo-500 dark:bg-indigo-600',\n    'gmb tri': 'bg-fuchsia-500 dark:bg-fuchsia-600',")

content = content.replace("'gmb 11': 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/50',\n};", "'gmb 11': 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/50',\n    'gmb tri': 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950/30 border-fuchsia-200 dark:border-fuchsia-800/50',\n};")

content = content.replace("'gmb 11': 'stroke-indigo-500 dark:stroke-indigo-400',\n};", "'gmb 11': 'stroke-indigo-500 dark:stroke-indigo-400',\n    'gmb tri': 'stroke-fuchsia-500 dark:stroke-fuchsia-400',\n};")

with open(file_path_utils, 'w', encoding='utf-8') as f:
    f.write(content)

# Update history.tsx
file_path_history = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\history.tsx'
with open(file_path_history, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("'gmb 4': 'Tidak terdeteksi adanya pertumbuhan tumor atau kelainan pada Central Nervous System (CNS) berdasarkan pemindaian ini.',", "'gmb 4': 'Tidak terdeteksi adanya pertumbuhan tumor atau kelainan pada Central Nervous System (CNS) berdasarkan pemindaian ini.',\n        'gmb tri': 'GMB TRI merupakan varian jenis lain yang terdeteksi dari hasil pemindaian ini. Diperlukan konsultasi lebih lanjut dengan spesialis untuk evaluasi.',")

with open(file_path_history, 'w', encoding='utf-8') as f:
    f.write(content)

print('Updated utils.ts and history.tsx')
