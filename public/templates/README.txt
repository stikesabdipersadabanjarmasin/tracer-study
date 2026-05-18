# Excel Template Folder

Place the official LLDIKTI tracer study template here as:

  tracer_template.xlsx

The export engine will:
1. Load this file at runtime via fetch("/templates/tracer_template.xlsx")
2. Read row 1 (header row) and map each cell value to a field code
   (e.g. "nimhsmsmh", "f8", "f502", "f5a1", ...)
3. Write each submission starting at row 2 into the matched columns
4. Preserve all original headers, column order, formatting, and structure

If the file is missing, the export falls back to a generated workbook
with all official field codes as headers in declaration order.

Field code matching is case-insensitive and exact (after trim).
