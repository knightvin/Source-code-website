import re

file_path = 'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\app\\Http\\Controllers\\CnsClassificationController.php'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Remove 'gmb tri' to 'gmb 3' logic
content = re.sub(r"        if \(\$label === 'gmb tri'\) \{\n            \$label = 'gmb 3';\n        \}\n        \n", '', content)

# Replace gmb 11 with gmb 11 and gmb tri in arrays and strings
content = content.replace("'gmb 11']", "'gmb 11', 'gmb tri']")
content = content.replace("gmb 11'", "gmb 11,gmb tri'")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Updated Controller')
