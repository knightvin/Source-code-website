file_path = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\app\\Http\\Controllers\\CnsClassificationController.php'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("'gmb 11,gmb tri', 'gmb tri']", "'gmb 11', 'gmb tri']")
content = content.replace("gmb 11,gmb tri,gmb tri", "gmb 11,gmb tri")
content = content.replace("gmb 11,gmb tri'", "gmb 11,gmb tri'")

# Also fix the validation rule if it got messed up:
content = content.replace("'in:gmb 1,gmb 2,gmb 3,gmb 4,gmb 5,gmb 6,gmb 7,gmb 8,gmb 9,gmb 10,gmb 11,gmb tri,gmb tri'", "'in:gmb 1,gmb 2,gmb 3,gmb 4,gmb 5,gmb 6,gmb 7,gmb 8,gmb 9,gmb 10,gmb 11,gmb tri'")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Fixed PHP mistakes')
