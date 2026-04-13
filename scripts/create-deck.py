from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

# Create presentation with 16:9 aspect ratio
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# Colors
DARK_NAVY = RGBColor(26, 26, 46)
BLUE_ACCENT = RGBColor(37, 99, 235)
RED_ACCENT = RGBColor(220, 38, 38)
LIGHT_BG = RGBColor(248, 250, 252)
GRAY_TEXT = RGBColor(100, 100, 100)
WHITE = RGBColor(255, 255, 255)

def add_title_slide(prs, title, subtitle):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank
    
    # Dark background
    background = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    background.fill.solid()
    background.fill.fore_color.rgb = DARK_NAVY
    background.line.fill.background()
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.5), Inches(11.5), Inches(1.5))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(54)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.LEFT
    
    # Subtitle
    sub_box = slide.shapes.add_textbox(Inches(0.8), Inches(4.2), Inches(11.5), Inches(0.8))
    tf = sub_box.text_frame
    p = tf.paragraphs[0]
    p.text = subtitle
    p.font.size = Pt(24)
    p.font.color.rgb = RGBColor(156, 163, 175)
    p.alignment = PP_ALIGN.LEFT
    
    return slide

def add_stat_slide(prs, stat, label, subtext=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Stat number
    stat_box = slide.shapes.add_textbox(Inches(0.8), Inches(2), Inches(11.5), Inches(2))
    tf = stat_box.text_frame
    p = tf.paragraphs[0]
    p.text = stat
    p.font.size = Pt(120)
    p.font.bold = True
    p.font.color.rgb = RED_ACCENT
    p.alignment = PP_ALIGN.LEFT
    
    # Label
    label_box = slide.shapes.add_textbox(Inches(0.8), Inches(4.2), Inches(11.5), Inches(1.5))
    tf = label_box.text_frame
    p = tf.paragraphs[0]
    p.text = label
    p.font.size = Pt(32)
    p.font.color.rgb = DARK_NAVY
    p.alignment = PP_ALIGN.LEFT
    
    if subtext:
        sub_box = slide.shapes.add_textbox(Inches(0.8), Inches(5.5), Inches(11.5), Inches(1))
        tf = sub_box.text_frame
        p = tf.paragraphs[0]
        p.text = subtext
        p.font.size = Pt(18)
        p.font.color.rgb = GRAY_TEXT
        p.alignment = PP_ALIGN.LEFT
    
    return slide

def add_content_slide(prs, title, bullets, highlight=None):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.5), Inches(1.2))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p.alignment = PP_ALIGN.LEFT
    
    # Bullets
    y_pos = 2.0
    for bullet in bullets:
        bullet_box = slide.shapes.add_textbox(Inches(0.8), Inches(y_pos), Inches(11.5), Inches(0.8))
        tf = bullet_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = "• " + bullet
        p.font.size = Pt(22)
        p.font.color.rgb = DARK_NAVY
        p.alignment = PP_ALIGN.LEFT
        y_pos += 0.75
    
    if highlight:
        # Highlight box
        highlight_shape = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(y_pos + 0.3), Inches(11.5), Inches(1)
        )
        highlight_shape.fill.solid()
        highlight_shape.fill.fore_color.rgb = LIGHT_BG
        highlight_shape.line.fill.background()
        
        highlight_box = slide.shapes.add_textbox(Inches(1.0), Inches(y_pos + 0.5), Inches(11.1), Inches(0.8))
        tf = highlight_box.text_frame
        p = tf.paragraphs[0]
        p.text = highlight
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        p.alignment = PP_ALIGN.LEFT
    
    return slide

def add_three_column_slide(prs, title, columns):
    """columns = [(header, text), (header, text), (header, text)]"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.5), Inches(1.2))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Columns
    col_width = 3.5
    for i, (header, text) in enumerate(columns):
        x = 0.8 + (i * (col_width + 0.4))
        
        # Header
        h_box = slide.shapes.add_textbox(Inches(x), Inches(2.2), Inches(col_width), Inches(0.6))
        tf = h_box.text_frame
        p = tf.paragraphs[0]
        p.text = header
        p.font.size = Pt(20)
        p.font.bold = True
        p.font.color.rgb = RED_ACCENT
        
        # Text
        t_box = slide.shapes.add_textbox(Inches(x), Inches(2.9), Inches(col_width), Inches(3))
        tf = t_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = text
        p.font.size = Pt(18)
        p.font.color.rgb = DARK_NAVY
        
    return slide

def add_process_slide(prs, title, steps):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.5), Inches(1))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Steps in two rows
    for i, (step_title, step_desc) in enumerate(steps):
        col = i % 2
        row = i // 2
        x = 0.8 + (col * 6)
        y = 2.0 + (row * 2.2)
        
        # Step number circle
        circle = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(x), Inches(y), Inches(0.5), Inches(0.5))
        circle.fill.solid()
        circle.fill.fore_color.rgb = BLUE_ACCENT
        circle.line.fill.background()
        
        num_box = slide.shapes.add_textbox(Inches(x), Inches(y + 0.08), Inches(0.5), Inches(0.4))
        tf = num_box.text_frame
        p = tf.paragraphs[0]
        p.text = str(i + 1)
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.alignment = PP_ALIGN.CENTER
        
        # Step title
        st_box = slide.shapes.add_textbox(Inches(x + 0.7), Inches(y), Inches(5), Inches(0.5))
        tf = st_box.text_frame
        p = tf.paragraphs[0]
        p.text = step_title
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = DARK_NAVY
        
        # Step description
        sd_box = slide.shapes.add_textbox(Inches(x + 0.7), Inches(y + 0.5), Inches(5), Inches(1.5))
        tf = sd_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = step_desc
        p.font.size = Pt(16)
        p.font.color.rgb = GRAY_TEXT
        
    return slide

def add_screenshot_slide(prs, title, image_path, annotations):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.5), Inches(0.8))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Screenshot
    if os.path.exists(image_path):
        slide.shapes.add_picture(image_path, Inches(0.5), Inches(1.3), width=Inches(8.5))
    
    # Annotations on right
    y_pos = 1.5
    for ann in annotations:
        ann_box = slide.shapes.add_textbox(Inches(9.3), Inches(y_pos), Inches(3.5), Inches(1))
        tf = ann_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = "→ " + ann
        p.font.size = Pt(14)
        p.font.color.rgb = DARK_NAVY
        y_pos += 1.0
    
    return slide

def add_metrics_slide(prs, title, metrics):
    """metrics = [(value, label), ...]"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.6), Inches(11.5), Inches(1))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Metrics in a row
    num_metrics = len(metrics)
    col_width = 11 / num_metrics
    for i, (value, label) in enumerate(metrics):
        x = 0.8 + (i * col_width)
        
        # Value
        v_box = slide.shapes.add_textbox(Inches(x), Inches(2.5), Inches(col_width - 0.3), Inches(1.2))
        tf = v_box.text_frame
        p = tf.paragraphs[0]
        p.text = value
        p.font.size = Pt(56)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        p.alignment = PP_ALIGN.CENTER
        
        # Label
        l_box = slide.shapes.add_textbox(Inches(x), Inches(3.8), Inches(col_width - 0.3), Inches(1.5))
        tf = l_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = label
        p.font.size = Pt(16)
        p.font.color.rgb = GRAY_TEXT
        p.alignment = PP_ALIGN.CENTER
    
    return slide

def add_cta_slide(prs, headline, subtext, cta):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Light background
    background = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    background.fill.solid()
    background.fill.fore_color.rgb = DARK_NAVY
    background.line.fill.background()
    
    # Headline
    h_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.2), Inches(11.5), Inches(1.5))
    tf = h_box.text_frame
    p = tf.paragraphs[0]
    p.text = headline
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = WHITE
    
    # Subtext
    s_box = slide.shapes.add_textbox(Inches(0.8), Inches(3.8), Inches(11.5), Inches(1))
    tf = s_box.text_frame
    p = tf.paragraphs[0]
    p.text = subtext
    p.font.size = Pt(20)
    p.font.color.rgb = RGBColor(156, 163, 175)
    
    # CTA
    cta_box = slide.shapes.add_textbox(Inches(0.8), Inches(5.2), Inches(11.5), Inches(0.8))
    tf = cta_box.text_frame
    p = tf.paragraphs[0]
    p.text = cta
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = BLUE_ACCENT
    
    return slide

# ============ BUILD THE DECK ============

# 1. Title
add_title_slide(prs, 
    "Change Radar",
    "AI-powered change orchestration  •  ADV Hackathon  •  April 2026"
)

# 2. The uncomfortable truth
add_stat_slide(prs,
    "70%",
    "of transformation programs fail to deliver intended value.",
    "Not because the strategy is wrong—because the organisation is overwhelmed."
)

# 3. Why this happens
add_three_column_slide(prs,
    "Three root causes drive transformation failure",
    [
        ("Change fatigue", "Too many initiatives hit the same people at the same time. Adoption drops. Burnout rises."),
        ("Invisible conflicts", "Teams run parallel work without knowing. Budgets, effort, and attention are wasted."),
        ("No single view", "Leaders can't see total load across the org. Every decision is made in a silo.")
    ]
)

# 4. The gap
add_content_slide(prs,
    "The tools exist to track projects. Nothing exists to orchestrate change.",
    [
        "Project management tools track deadlines and deliverables",
        "Portfolio tools track budgets and resources",
        "But nothing shows cumulative change load hitting your people",
        "And nothing predicts which initiatives will collide"
    ],
    "This is a white space. The problem is universal, and no solution exists."
)

# 5. Introducing Change Radar
add_stat_slide(prs,
    "0",
    "tools on the market use AI to predict and orchestrate change load.",
    "Change Radar is built to fill this gap."
)

# 6. How it works
add_process_slide(prs,
    "Four steps from intake to orchestrated action",
    [
        ("Natural language intake", "Describe your initiative in plain English. AI extracts dates, teams, scope, and impact factors automatically."),
        ("AI-powered load scoring", "System calculates change burden per team based on timing, people affected, and complexity."),
        ("Heatmap visualisation", "See cumulative load by team over time. Instantly spot overload and conflict peaks."),
        ("Intelligent recommendations", "AI suggests timing adjustments and sequencing changes to reduce collisions.")
    ]
)

# 7. Screenshot - Dashboard
screenshot_path = r"C:\Users\grace\OneDrive\Desktop\Hackathon folder\.specify\specs\001-ai-powered-change\screenshots\01-dashboard.png"
add_screenshot_slide(prs,
    "The Executive Dashboard: Real-time visibility across all initiatives",
    screenshot_path,
    [
        "Summary cards show total initiatives, high-load teams, and active conflicts",
        "Heatmap displays load by team × month with color intensity",
        "Quick intake form to add initiatives directly",
        "Live AI analysis status indicator"
    ]
)

# 8. Screenshot - Portfolio
screenshot_path2 = r"C:\Users\grace\OneDrive\Desktop\Hackathon folder\.specify\specs\001-ai-powered-change\screenshots\03-portfolio-list.png"
add_screenshot_slide(prs,
    "Portfolio View: Track initiatives and simulate timing changes",
    screenshot_path2,
    [
        "Portfolio list with teams, people affected, dates, stage",
        "Conflict badges flag overlapping initiatives",
        "Simulate timing to test what-if scenarios",
        "Conflict panel shows exactly which initiatives clash"
    ]
)

# 9. Demo results
add_metrics_slide(prs,
    "What we found in our demo: 8 initiatives revealed hidden risk",
    [
        ("10", "active conflicts detected between initiatives"),
        ("2", "teams flagged as high-load risk"),
        ("10×", "peak load on Operations team in Q3"),
        ("8.8×", "peak load on Engineering in August")
    ]
)

# 10. Why now, why us
add_content_slide(prs,
    "Why ADAPTOVATE is positioned to build this",
    [
        "Deep change management expertise across 100+ enterprise clients",
        "Proven AI delivery capability—this is a working prototype, built in 48 hours",
        "We've seen this problem kill transformations. We built the solution.",
        "Microsoft partner with certified AI engineering capability"
    ],
    "This isn't a concept deck. It's a working demo that solves a problem we see every engagement."
)

# 11. CTA
add_cta_slide(prs,
    "One ask: Let us pilot this with a real transformation.",
    "We'll prove that better visibility leads to better outcomes—and fewer failed initiatives.",
    "→ Pilot with 5 concurrent initiatives  →  Measure conflict detection  →  Package for scale"
)

# Save
output_path = r"C:\Users\grace\OneDrive\Desktop\Change-Radar-v3.pptx"
prs.save(output_path)
print(f"Saved to: {output_path}")
