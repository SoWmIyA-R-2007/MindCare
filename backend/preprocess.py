import re
from typing import Dict, Any, List

FEATURE_NAMES = [
    'gender',
    'age',
    'academic_pressure',
    'study_hours',
    'sleep_duration',
    'stress_level',
    'physical_activity',
    'appetite',
    'social_interaction',
    'financial_stress'
]

# Keywords for sentiment analysis
NEGATIVE_KEYWORDS = [
    "stressed", "anxious", "depressed", "overwhelmed", "tired", "exhausted",
    "sad", "lonely", "hopeless", "angry", "scared", "fear", "panic", "worry",
    "struggling", "fail", "failure", "hate", "crying", "miserable", "breakup",
    "pain", "worthless", "helpless", "burden"
]

POSITIVE_KEYWORDS = [
    "happy", "calm", "relaxed", "excited", "grateful", "peaceful", "good",
    "great", "hopeful", "confident", "joy", "loved", "motivated", "energetic",
    "accomplished", "content", "blessed", "optimistic", "satisfied", "cheerful"
]

RECOMMENDATION_CATALOG = {
    "sleep": [
        "Maintain a consistent sleep schedule (7–8 hours per night).",
        "Avoid screens 30 minutes before bedtime and create a relaxing environment."
    ],
    "stress": [
        "Practice 5 minutes of deep box breathing (4s in, 4s hold, 4s out).",
        "Take a 10-minute mindful outdoor walk to reset your attention."
    ],
    "activity": [
        "Engage in 20 minutes of light exercise or stretching.",
        "Take short movement breaks every hour during work or study."
    ],
    "social": [
        "Reach out to a close friend, family member, or trusted peer today.",
        "Spend quality screen-free time with someone who supports you."
    ],
    "academic": [
        "Use the Pomodoro technique (25 min focus, 5 min break) for study sessions.",
        "Break large academic tasks into smaller, manageable sub-goals."
    ],
    "general": [
        "Listen to a calming music playlist or ambient soundscape.",
        "Write down three things you are grateful for today in your journal."
    ]
}

def analyze_journal(text: str) -> Dict[str, Any]:
    """Analyzes sentiment and emotion keywords in journal entries."""
    if not text or not text.strip():
        return {
            "sentiment": "Neutral",
            "score": 0.0,
            "keywords_detected": [],
            "journal_summary": "No journal entry provided."
        }
        
    cleaned_text = re.sub(r'[^\w\s]', '', text.lower())
    words = cleaned_text.split()
    
    pos_count = sum(1 for w in words if w in POSITIVE_KEYWORDS)
    neg_count = sum(1 for w in words if w in NEGATIVE_KEYWORDS)
    
    detected_pos = [w for w in words if w in POSITIVE_KEYWORDS]
    detected_neg = [w for w in words if w in NEGATIVE_KEYWORDS]
    all_keywords = list(set(detected_pos + detected_neg))
    
    total = pos_count + neg_count
    if total == 0:
        sentiment = "Neutral"
        score = 0.0
    else:
        score = (pos_count - neg_count) / float(total)
        if score > 0.2:
            sentiment = "Positive"
        elif score < -0.2:
            sentiment = "Negative"
        else:
            sentiment = "Neutral"
            
    return {
        "sentiment": sentiment,
        "score": round(score, 2),
        "keywords_detected": all_keywords,
        "journal_summary": f"Detected {sentiment.lower()} tone with emotions: {', '.join(all_keywords) if all_keywords else 'balanced'}."
    }

def generate_recommendations(
    stress_level: int,
    depression_risk: str,
    anxiety_risk: str,
    sleep_duration: float,
    physical_activity: int,
    social_interaction: int,
    journal_analysis: Dict[str, Any]
) -> List[Dict[str, str]]:
    """Generates a tailored checklist of 4-5 actionable recommendations."""
    recs = []
    
    # Stress & Anxiety rules
    if stress_level >= 7 or anxiety_risk in ["Medium", "High"]:
        recs.append({"title": "Practice breathing exercises", "category": "stress", "detail": RECOMMENDATION_CATALOG["stress"][0]})
        recs.append({"title": "Take a 10-minute walk", "category": "activity", "detail": RECOMMENDATION_CATALOG["stress"][1]})
    else:
        recs.append({"title": "Listen to calming music", "category": "general", "detail": RECOMMENDATION_CATALOG["general"][0]})
        
    # Sleep rules
    if sleep_duration < 7.0:
        recs.append({"title": "Sleep at least 7 hours", "category": "sleep", "detail": RECOMMENDATION_CATALOG["sleep"][0]})
    else:
        recs.append({"title": "Maintain bedtime routine", "category": "sleep", "detail": RECOMMENDATION_CATALOG["sleep"][1]})
        
    # Activity rules
    if physical_activity <= 2:
        recs.append({"title": "20-min light exercise or stretching", "category": "activity", "detail": RECOMMENDATION_CATALOG["activity"][0]})
        
    # Social rules
    if social_interaction <= 2 or depression_risk in ["Medium", "High"]:
        recs.append({"title": "Connect with a supportive friend", "category": "social", "detail": RECOMMENDATION_CATALOG["social"][0]})
        
    # Journal sentiment rule
    if journal_analysis.get("sentiment") == "Negative":
        recs.append({"title": "Gratitude journaling reflection", "category": "general", "detail": RECOMMENDATION_CATALOG["general"][1]})
    elif len(recs) < 4:
        recs.append({"title": "Structured focus block (Pomodoro)", "category": "academic", "detail": RECOMMENDATION_CATALOG["academic"][0]})
        
    return recs[:5]
