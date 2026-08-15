import re

files = [
    'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\analytics.tsx',
    'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\history.tsx',
    'C:\\Users\\Administrator\\Desktop\\Dev\\leafAI\\resources\\js\\pages\\classifications\\predict.tsx'
]

for file_path in files:
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Add imports
    if 'import { GMB_CATEGORIES' not in content:
        content = content.replace("import { Button } from '@/components/ui/button';", "import { Button } from '@/components/ui/button';\nimport { GMB_CATEGORIES, CATEGORY_COLORS, CATEGORY_TEXT_COLORS, CATEGORY_STROKE_COLORS } from '@/lib/utils';")

    # Update prediction type
    content = re.sub(r"prediction: 'Glioma'.*?;", "prediction: string;", content)
    content = re.sub(r"expectedPrediction: 'Glioma'.*?;", "expectedPrediction: string;", content)

    # Remove categories, colors, textColors from component
    content = re.sub(r"    const categories = \['Glioma', 'Meningioma', 'Pituitary Tumor', 'Normal'\];\n", "", content)
    content = re.sub(r"    const colors = \{\n.*?    \};\n", "", content, flags=re.DOTALL)
    content = re.sub(r"    const textColors = \{\n.*?    \};\n", "", content, flags=re.DOTALL)

    # Update references to use GMB_CATEGORIES etc.
    content = content.replace("categories.map", "GMB_CATEGORIES.map")
    content = content.replace("categories.includes", "GMB_CATEGORIES.includes")
    content = content.replace("colors[category as keyof typeof colors]", "CATEGORY_COLORS[category]")
    content = content.replace("colors[category]", "CATEGORY_COLORS[category]")
    content = content.replace("textColors[item.prediction]", "CATEGORY_TEXT_COLORS[item.prediction]")
    content = content.replace("textColors[prediction as keyof typeof textColors]", "CATEGORY_TEXT_COLORS[prediction]")
    content = content.replace("textColors[prediction]", "CATEGORY_TEXT_COLORS[prediction]")

    # For predict.tsx specific things
    content = content.replace("const outcomes: ('Glioma' | 'Meningioma' | 'Pituitary Tumor' | 'Normal')[]", "const outcomes: string[]")
    content = content.replace("'Glioma' | 'Meningioma' | 'Pituitary Tumor' | 'Normal'", "string")
    
    # predict.tsx stroke and fill hardcodes
    content = re.sub(r"result\.prediction === 'Glioma' \? '#f43f5e' : result\.prediction === 'Meningioma' \? '#f59e0b' : '#1a56db'", "CATEGORY_STROKE_COLORS[result.prediction] || '#1a56db'", content)
    content = re.sub(r"result\.prediction === 'Glioma' \? 'GLI' : result\.prediction === 'Meningioma' \? 'MNG' : 'PIT'", "result.prediction.substring(0,3).toUpperCase()", content)
    content = re.sub(r"result\.prediction === 'Glioma' \? 'bg-rose-500' : result\.prediction === 'Meningioma' \? 'bg-amber-500' : result\.prediction === 'Pituitary Tumor' \? 'bg-blue-600' : 'bg-emerald-500'", "CATEGORY_COLORS[result.prediction] || 'bg-slate-500'", content)

    # history.tsx badges
    content = re.sub(r"const getBadgeColor = \(prediction: string\) => \{\n.*?return 'bg-slate-100 text-slate-800';\n    \};", "const getBadgeColor = (prediction: string) => CATEGORY_TEXT_COLORS[prediction] || 'text-slate-600 bg-slate-50 border-slate-200';", content, flags=re.DOTALL)

    # also update history.tsx badge function usages if any. Actually, CATEGORY_TEXT_COLORS contains all the bg, text, border classes.
    
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
print('Updated files')
