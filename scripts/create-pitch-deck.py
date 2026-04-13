from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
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
LIGHT_BG = RGBColor(240, 244, 248)
GRAY_TEXT = RGBColor(100, 100, 100)
WHITE = RGBColor(255, 255, 255)
DARK_TEXT = RGBColor(30, 30, 30)

def add_title_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Dark background
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    bg.fill.solid()
    bg.fill.fore_color.rgb = DARK_NAVY
    bg.line.fill.background()
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.5), Inches(11.5), Inches(1.5))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = "Change Radar"
    p.font.size = Pt(60)
    p.font.bold = True
    p.font.color.rgb = WHITE
    
    # Subtitle
    sub_box = slide.shapes.add_textbox(Inches(0.8), Inches(4.0), Inches(11.5), Inches(1))
    tf = sub_box.text_frame
    p = tf.paragraphs[0]
    p.text = "AI-Powered Change Orchestration for Enterprise Transformation"
    p.font.size = Pt(28)
    p.font.color.rgb = RGBColor(156, 163, 175)
    
    # Footer
    footer = slide.shapes.add_textbox(Inches(0.8), Inches(6.2), Inches(11.5), Inches(0.5))
    tf = footer.text_frame
    p = tf.paragraphs[0]
    p.text = "ADV Hackathon  •  April 2026"
    p.font.size = Pt(16)
    p.font.color.rgb = RGBColor(100, 100, 100)
    
    return slide

def add_executive_summary_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.5), Inches(0.7))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = "Executive summary"
    p.font.size = Pt(32)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Situation
    s_label = slide.shapes.add_textbox(Inches(0.8), Inches(1.4), Inches(2), Inches(0.5))
    tf = s_label.text_frame
    p = tf.paragraphs[0]
    p.text = "Situation"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = BLUE_ACCENT
    
    s_text = slide.shapes.add_textbox(Inches(2.8), Inches(1.4), Inches(9.5), Inches(1.2))
    tf = s_text.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Enterprise organisations are running more change than ever—multiple transformation programs, tech rollouts, and process changes hitting the same teams simultaneously."
    p.font.size = Pt(16)
    p.font.color.rgb = DARK_TEXT
    
    # Complication
    c_label = slide.shapes.add_textbox(Inches(0.8), Inches(2.8), Inches(2), Inches(0.5))
    tf = c_label.text_frame
    p = tf.paragraphs[0]
    p.text = "Complication"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = RED_ACCENT
    
    c_text = slide.shapes.add_textbox(Inches(2.8), Inches(2.8), Inches(9.5), Inches(1.5))
    tf = c_text.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "No one can see the cumulative load. PMOs track projects in silos. Conflicts are discovered during execution—not planning. 70% of transformations fail because organisations are overwhelmed, not because strategy is wrong."
    p.font.size = Pt(16)
    p.font.color.rgb = DARK_TEXT
    
    # Resolution
    r_label = slide.shapes.add_textbox(Inches(0.8), Inches(4.5), Inches(2), Inches(0.5))
    tf = r_label.text_frame
    p = tf.paragraphs[0]
    p.text = "Resolution"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = RGBColor(16, 185, 129)  # Green
    
    r_text = slide.shapes.add_textbox(Inches(2.8), Inches(4.5), Inches(9.5), Inches(1.5))
    tf = r_text.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Change Radar is an AI-powered orchestration engine that gives leaders real-time visibility into cumulative change load. It detects conflicts before they cause damage, and suggests optimal timing to reduce team overload."
    p.font.size = Pt(16)
    p.font.color.rgb = DARK_TEXT
    
    # Bottom ask
    ask_box = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(6.2), Inches(11.5), Inches(0.7))
    ask_box.fill.solid()
    ask_box.fill.fore_color.rgb = LIGHT_BG
    ask_box.line.fill.background()
    
    ask_text = slide.shapes.add_textbox(Inches(1.0), Inches(6.3), Inches(11.1), Inches(0.5))
    tf = ask_text.text_frame
    p = tf.paragraphs[0]
    p.text = "Ask: Pilot Change Radar with a real client transformation to prove better visibility drives better outcomes."
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    return slide

def add_problem_statement_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.5), Inches(0.8))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = "The problem and why this matters for your business"
    p.font.size = Pt(32)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Intro paragraph
    intro_box = slide.shapes.add_textbox(Inches(0.8), Inches(1.3), Inches(11.5), Inches(1.0))
    tf = intro_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Organisations running multiple change initiatives have no shared visibility into what is happening across the business - leading to change fatigue, duplicated effort, and resource conflicts that go undetected until they cause damage."
    p.font.size = Pt(18)
    p.font.color.rgb = DARK_TEXT
    
    # Three columns
    columns = [
        ("Change fatigue", 
         "Too many initiatives hit the same people at the same time - reducing adoption and burning out the workforce."),
        ("Invisible duplication", 
         "Teams run parallel work without knowing it - wasting budget, effort, and leadership attention."),
        ("No single view", 
         "Leaders can't see total change load across the org. Decisions are made in silos, not strategically.")
    ]
    
    for i, (header, text) in enumerate(columns):
        x = 0.8 + (i * 4.0)
        
        # Blue accent line
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(3.5), Inches(3.6), Inches(0.08))
        line.fill.solid()
        line.fill.fore_color.rgb = BLUE_ACCENT
        line.line.fill.background()
        
        # Header
        h_box = slide.shapes.add_textbox(Inches(x), Inches(3.7), Inches(3.6), Inches(0.6))
        tf = h_box.text_frame
        p = tf.paragraphs[0]
        p.text = header
        p.font.size = Pt(20)
        p.font.bold = True
        p.font.color.rgb = DARK_NAVY
        
        # Description
        t_box = slide.shapes.add_textbox(Inches(x), Inches(4.4), Inches(3.6), Inches(2.0))
        tf = t_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = text
        p.font.size = Pt(16)
        p.font.color.rgb = GRAY_TEXT
    
    return slide

def add_problem_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.3), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Change overload—not bad strategy—kills 70% of transformations"
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Big stat
    stat_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.0), Inches(4), Inches(2))
    tf = stat_box.text_frame
    p = tf.paragraphs[0]
    p.text = "70%"
    p.font.size = Pt(120)
    p.font.bold = True
    p.font.color.rgb = RED_ACCENT
    
    stat_label = slide.shapes.add_textbox(Inches(0.8), Inches(4.2), Inches(4), Inches(1))
    tf = stat_label.text_frame
    p = tf.paragraphs[0]
    p.text = "of transformation programs fail to deliver intended value"
    p.font.size = Pt(20)
    p.font.color.rgb = GRAY_TEXT
    
    # Right side - why
    why_box = slide.shapes.add_textbox(Inches(5.5), Inches(2.0), Inches(7), Inches(4))
    tf = why_box.text_frame
    tf.word_wrap = True
    
    p = tf.paragraphs[0]
    p.text = "Not because the strategy is wrong."
    p.font.size = Pt(24)
    p.font.color.rgb = DARK_NAVY
    p.space_after = Pt(20)
    
    p = tf.add_paragraph()
    p.text = "Because the organisation is overwhelmed."
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p.space_after = Pt(30)
    
    p = tf.add_paragraph()
    p.text = "• Multiple initiatives compete for the same teams"
    p.font.size = Pt(18)
    p.font.color.rgb = DARK_TEXT
    p.space_after = Pt(12)
    
    p = tf.add_paragraph()
    p.text = "• Conflicts discovered during execution, not planning"
    p.font.size = Pt(18)
    p.font.color.rgb = DARK_TEXT
    p.space_after = Pt(12)
    
    p = tf.add_paragraph()
    p.text = "• No visibility into cumulative load on people"
    p.font.size = Pt(18)
    p.font.color.rgb = DARK_TEXT
    p.space_after = Pt(12)
    
    p = tf.add_paragraph()
    p.text = "• Change fatigue drives attrition and resistance"
    p.font.size = Pt(18)
    p.font.color.rgb = DARK_TEXT
    
    return slide

def add_why_matters_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.3), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Change fatigue is a top-3 client risk—yet PMOs are flying blind"
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Three columns
    columns = [
        ("Every enterprise transformation we deliver", 
         "involves multiple workstreams hitting the same teams. We see the damage when load isn't visible."),
        ("Change fatigue is now a top-3 risk", 
         "in transformation programs. Clients cite it as a primary cause of adoption failure and initiative abandonment."),
        ("PMOs lack the tools", 
         "to see cumulative impact. They track projects—not the total burden on people. Decisions are made blind.")
    ]
    
    for i, (header, text) in enumerate(columns):
        x = 0.8 + (i * 4.1)
        
        # Header
        h_box = slide.shapes.add_textbox(Inches(x), Inches(2.0), Inches(3.8), Inches(1.5))
        tf = h_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = header
        p.font.size = Pt(20)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        
        # Text
        t_box = slide.shapes.add_textbox(Inches(x), Inches(3.5), Inches(3.8), Inches(2.5))
        tf = t_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = text
        p.font.size = Pt(18)
        p.font.color.rgb = DARK_TEXT
    
    # Bottom highlight
    highlight = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(6.0), Inches(11.5), Inches(0.8))
    highlight.fill.solid()
    highlight.fill.fore_color.rgb = LIGHT_BG
    highlight.line.fill.background()
    
    hl_text = slide.shapes.add_textbox(Inches(1.0), Inches(6.15), Inches(11.1), Inches(0.6))
    tf = hl_text.text_frame
    p = tf.paragraphs[0]
    p.text = "We need a tool that gives leaders real-time visibility into change load—before commitments are made."
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    return slide

def add_market_gap_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.3), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "No tool on the market orchestrates change load with AI"
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Left - what exists
    left_header = slide.shapes.add_textbox(Inches(0.8), Inches(2.0), Inches(5.5), Inches(0.6))
    tf = left_header.text_frame
    p = tf.paragraphs[0]
    p.text = "What exists today"
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = GRAY_TEXT
    
    existing = [
        "Project management tools (Jira, Asana, Monday)",
        "Portfolio management (Planview, Clarity)",
        "Resource management (Float, Resource Guru)",
        "Change management frameworks (Prosci, ADKAR)"
    ]
    
    y = 2.7
    for item in existing:
        box = slide.shapes.add_textbox(Inches(0.8), Inches(y), Inches(5.5), Inches(0.5))
        tf = box.text_frame
        p = tf.paragraphs[0]
        p.text = "✓  " + item
        p.font.size = Pt(18)
        p.font.color.rgb = GRAY_TEXT
        y += 0.6
    
    # Right - what's missing
    right_header = slide.shapes.add_textbox(Inches(7), Inches(2.0), Inches(5.5), Inches(0.6))
    tf = right_header.text_frame
    p = tf.paragraphs[0]
    p.text = "What's missing"
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = RED_ACCENT
    
    missing = [
        "Cumulative load visibility across ALL initiatives",
        "AI-powered conflict prediction before execution",
        "One-click timing recommendations from AI",
        "Heatmap drill-down: click cell → see affected initiatives"
    ]
    
    y = 2.7
    for item in missing:
        box = slide.shapes.add_textbox(Inches(7), Inches(y), Inches(5.5), Inches(0.5))
        tf = box.text_frame
        p = tf.paragraphs[0]
        p.text = "✗  " + item
        p.font.size = Pt(18)
        p.font.color.rgb = RED_ACCENT
        y += 0.6
    
    # Bottom stat
    stat_box = slide.shapes.add_textbox(Inches(0.8), Inches(5.5), Inches(11.5), Inches(1.2))
    tf = stat_box.text_frame
    p = tf.paragraphs[0]
    p.text = "0 tools on the market use AI to predict and orchestrate change load in real time."
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p.alignment = PP_ALIGN.CENTER
    
    return slide

def add_solution_intro_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Dark background
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    bg.fill.solid()
    bg.fill.fore_color.rgb = DARK_NAVY
    bg.line.fill.background()
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.3), Inches(11.5), Inches(1.5))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = "Change Radar"
    p.font.size = Pt(54)
    p.font.bold = True
    p.font.color.rgb = WHITE
    
    # Subtitle
    sub_box = slide.shapes.add_textbox(Inches(0.8), Inches(3.8), Inches(11.5), Inches(1.5))
    tf = sub_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "The first AI platform that gives leaders real-time visibility into cumulative change load—so they can orchestrate transformation instead of hoping it works."
    p.font.size = Pt(24)
    p.font.color.rgb = RGBColor(180, 180, 180)
    
    return slide

def add_how_it_works_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.15), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Intake → Score → Visualise → Orchestrate in one platform"
    p.font.size = Pt(26)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Add screenshot on left side
    screenshot_path = r"C:\Users\grace\OneDrive\Desktop\screenshot-dashboard.png"
    if os.path.exists(screenshot_path):
        slide.shapes.add_picture(screenshot_path, Inches(0.5), Inches(1.2), width=Inches(7.5))
    
    # Steps on right side - condensed
    steps = [
        ("1. Intake", "Natural language input - AI extracts dates, teams, scope automatically (no forms)"),
        ("2. Score", "AI calculates change load per team per month based on timing, people, complexity"),
        ("3. Visualise", "Heatmap shows all teams' load at a glance - click any cell to drill down"),
        ("4. Orchestrate", "AI timing advisor suggests optimal windows with one click")
    ]
    
    y = 1.4
    for label, desc in steps:
        # Label
        l_box = slide.shapes.add_textbox(Inches(8.3), Inches(y), Inches(4.5), Inches(0.4))
        tf = l_box.text_frame
        p = tf.paragraphs[0]
        p.text = label
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        
        # Description
        d_box = slide.shapes.add_textbox(Inches(8.3), Inches(y + 0.35), Inches(4.5), Inches(0.8))
        tf = d_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(14)
        p.font.color.rgb = GRAY_TEXT
        
        y += 1.25
    
    return slide

def add_value_delivered_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.15), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "AI suggests optimal timing windows to reduce conflicts"
    p.font.size = Pt(26)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Add AI suggestions screenshot on right
    screenshot_path = r"C:\Users\grace\OneDrive\Desktop\screenshot-ai-suggestions.png"
    if os.path.exists(screenshot_path):
        slide.shapes.add_picture(screenshot_path, Inches(5.5), Inches(1.1), width=Inches(7.5))
    
    # Value points on left - condensed
    values = [
        ("One-click AI analysis", 
         "Select any initiative and click 'AI Suggest' - Claude analyzes portfolio and returns timing recommendations."),
        ("Risk-ranked suggestions", 
         "Each option shows risk level (low/medium/high), conflicts avoided, and rationale for the timing."),
        ("Instant application", 
         "Click any suggestion to apply it to the sim dates. Then simulate to preview heatmap impact."),
        ("Current state diagnosis", 
         "See which teams are overloaded NOW before exploring alternatives - no more guessing.")
    ]
    
    y = 1.3
    for title, desc in values:
        # Title
        t_box = slide.shapes.add_textbox(Inches(0.5), Inches(y), Inches(4.8), Inches(0.5))
        tf = t_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(16)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        
        # Description
        d_box = slide.shapes.add_textbox(Inches(0.5), Inches(y + 0.4), Inches(4.8), Inches(0.9))
        tf = d_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(14)
        p.font.color.rgb = GRAY_TEXT
        
        y += 1.35
    
    return slide

def add_demo_results_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.15), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "One glance shows which teams are overloaded and when"
    p.font.size = Pt(26)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    # Add portfolio screenshot
    screenshot_path = r"C:\Users\grace\OneDrive\Desktop\screenshot-portfolio.png"
    if os.path.exists(screenshot_path):
        slide.shapes.add_picture(screenshot_path, Inches(0.3), Inches(1.1), width=Inches(7.2))
    
    # Key insights on right
    insights = [
        ("See team load at a glance", "Heatmap shows every team's load by month - red = overloaded"),
        ("Click any cell to drill down", "Jump straight to which initiatives are loading that team"),
        ("Filter by business unit", "Slice the portfolio to see just your division's initiatives"),
        ("10 conflicts auto-detected", "Overlapping initiatives flagged before they cause damage")
    ]
    
    y = 1.3
    for title, desc in insights:
        # Title
        t_box = slide.shapes.add_textbox(Inches(7.8), Inches(y), Inches(5), Inches(0.5))
        tf = t_box.text_frame
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        
        # Description
        d_box = slide.shapes.add_textbox(Inches(7.8), Inches(y + 0.45), Inches(5), Inches(0.7))
        tf = d_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(15)
        p.font.color.rgb = GRAY_TEXT
        
        y += 1.3
    
    # Bottom callout
    callout = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(7.8), Inches(6.0), Inches(5), Inches(0.8))
    callout.fill.solid()
    callout.fill.fore_color.rgb = LIGHT_BG
    callout.line.fill.background()
    
    c_text = slide.shapes.add_textbox(Inches(8.0), Inches(6.15), Inches(4.6), Inches(0.6))
    tf = c_text.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "All invisible before. Standard PMO tools would show 8 projects on track."
    p.font.size = Pt(14)
    p.font.color.rgb = DARK_NAVY
    
    return slide

def add_why_us_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.3), Inches(11.5), Inches(1.0))
    tf = title_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "Working prototype built in 48 hours, ready to pilot"
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    
    points = [
        ("We've seen this problem kill transformations",
         "Across 100+ enterprise clients, change overload is a top-3 failure mode. We didn't need to research the problem—we've lived it."),
        ("We have the AI capability to solve it",
         "Every ADAPTOVATE consultant is AI-certified. Claude-powered timing analysis built by our people, not outsourced."),
        ("This is a working prototype, not a concept",
         "Built in 48 hours. Real AI scoring. One-click timing suggestions. Heatmap drill-down. Ready to pilot tomorrow.")
    ]
    
    y = 1.8
    for title, desc in points:
        # Title
        t_box = slide.shapes.add_textbox(Inches(0.8), Inches(y), Inches(11.5), Inches(0.7))
        tf = t_box.text_frame
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(22)
        p.font.bold = True
        p.font.color.rgb = BLUE_ACCENT
        
        # Description
        d_box = slide.shapes.add_textbox(Inches(0.8), Inches(y + 0.6), Inches(11.5), Inches(1))
        tf = d_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = desc
        p.font.size = Pt(18)
        p.font.color.rgb = DARK_TEXT
        
        y += 1.7
    
    return slide

def add_cta_slide(prs):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    
    # Dark background
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    bg.fill.solid()
    bg.fill.fore_color.rgb = DARK_NAVY
    bg.line.fill.background()
    
    # Headline
    h_box = slide.shapes.add_textbox(Inches(0.8), Inches(2.5), Inches(11.5), Inches(1.5))
    tf = h_box.text_frame
    p = tf.paragraphs[0]
    p.text = "Let us pilot Change Radar with a real transformation"
    p.font.size = Pt(40)
    p.font.bold = True
    p.font.color.rgb = WHITE
    
    # Subtext
    s_box = slide.shapes.add_textbox(Inches(0.8), Inches(3.8), Inches(11.5), Inches(1.2))
    tf = s_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "We'll prove that better visibility leads to better outcomes—fewer conflicts, less fatigue, higher success rates."
    p.font.size = Pt(22)
    p.font.color.rgb = RGBColor(180, 180, 180)
    
    # Steps
    steps_box = slide.shapes.add_textbox(Inches(0.8), Inches(5.3), Inches(11.5), Inches(0.8))
    tf = steps_box.text_frame
    p = tf.paragraphs[0]
    p.text = "Pilot with 5 initiatives  →  Measure conflict detection  →  Quantify value  →  Scale"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = BLUE_ACCENT
    
    return slide

# ============ BUILD THE DECK ============

# Slide 1: Title
add_title_slide(prs)

# Slide 2: Executive Summary (SCR)
add_executive_summary_slide(prs)

# Slide 3: Problem statement (3-column)
add_problem_statement_slide(prs)

# Slide 4: Market gap
add_market_gap_slide(prs)

# Slide 5: Solution intro
add_solution_intro_slide(prs)

# Slide 6: How it works
add_how_it_works_slide(prs)

# Slide 7: AI timing
add_value_delivered_slide(prs)

# Slide 8: Demo results
add_demo_results_slide(prs)

# Slide 9: Why us
add_why_us_slide(prs)

# Slide 10: CTA
add_cta_slide(prs)

# Save
output_path = r"C:\Users\grace\OneDrive\Desktop\Change-Radar-Pitch-v2.pptx"
prs.save(output_path)
print(f"Saved to: {output_path}")
print("10 slides - streamlined deck")
