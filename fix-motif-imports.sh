#!/bin/bash

# Script to remove Motif imports and replace with standard React/Lucide

echo "Fixing Motif imports in all components..."

# Find all files with Motif imports
FILES=$(grep -r "@ey-xd/motif" src --include="*.jsx" --include="*.js" -l)

for file in $FILES; do
    echo "Processing: $file"
    
    # Remove Motif imports
    sed -i '' '/import.*@ey-xd\/motif/d' "$file"
    
    # Remove MotifCard wrappers - replace with div
    sed -i '' 's/<MotifCard>/<div className="widget-card">/g' "$file"
    sed -i '' 's/<\/MotifCard>/<\/div>/g' "$file"
    
    # Remove slot attributes
    sed -i '' 's/ slot="[^"]*"//g' "$file"
    
    # Remove Motif icon HTML renders
    sed -i '' 's/dangerouslySetInnerHTML={{[^}]*}}//g' "$file"
    
    echo "  ✓ Fixed $file"
done

echo "Done! Please review the changes and add necessary Lucide-react imports manually."
