from pathlib import Path
from html import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    HRFlowable,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "output" / "pdf" / "Signals of Genres - Final Speaker Notes.pdf"

pdfmetrics.registerFont(TTFont("ArialEmbedded", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("ArialEmbedded-Bold", r"C:\Windows\Fonts\arialbd.ttf"))
pdfmetrics.registerFont(TTFont("ArialEmbedded-Italic", r"C:\Windows\Fonts\ariali.ttf"))
pdfmetrics.registerFont(TTFont("ArialEmbedded-BoldItalic", r"C:\Windows\Fonts\arialbi.ttf"))
pdfmetrics.registerFontFamily(
    "ArialEmbedded",
    normal="ArialEmbedded",
    bold="ArialEmbedded-Bold",
    italic="ArialEmbedded-Italic",
    boldItalic="ArialEmbedded-BoldItalic",
)

PAPER = colors.HexColor("#F7F4EC")
INK = colors.HexColor("#191919")
MUTED = colors.HexColor("#58615F")
PURPLE = colors.HexColor("#48298A")
MAGENTA = colors.HexColor("#C31989")
RED = colors.HexColor("#D62B3C")
TEAL = colors.HexColor("#1C8B8F")
CORAL = colors.HexColor("#D45942")
GOLD_LIGHT = colors.HexColor("#F3E7BF")
TEAL_LIGHT = colors.HexColor("#D8EFEA")
CORAL_LIGHT = colors.HexColor("#F4D8D1")


slides = [
    {
        "n": 1,
        "title": "Statistically, What Makes Music Genres Different?",
        "time": 12,
        "say": "Good morning, judges. I'm Robben Wijanathan, and my project asks a simple question: statistically, what makes music genres sound different? I followed that question from what we hear, into the signal, and finally into a prediction model.",
        "remember": [
            "Genre is a human label; this project measures associations between labels and audio signals.",
            "The central claim is modest: sound contains useful genre information, but it does not define genre perfectly.",
        ],
        "transition": "First, listen to two songs.",
    },
    {
        "n": 2,
        "title": "First, listen",
        "time": 30,
        "say": "The first clip is 'Last Nite' by The Strokes. The second is 'Midnight City' by M83. [Play about 10 seconds of each.] They sound clearly different. Keep that judgment in mind, because the project begins with a gap: our ears decide quickly, while a computer only receives numbers.",
        "remember": [
            "These two commercial songs are an opening demonstration and are not part of FMA Small.",
            "Do not explain the difference yet. Let the audience experience it first.",
        ],
        "transition": "What clues did our ears use so quickly?",
    },
    {
        "n": 3,
        "title": "Our ears decide first",
        "time": 12,
        "say": "We hear several clues together: instruments, texture, and pulse. The computer receives the audio signal, but the words 'guitar', 'synth', or 'energetic' are not written inside that signal.",
        "remember": [
            "The slide is motivation, not a result from the dataset.",
            "The model does not recognize instruments directly.",
        ],
        "transition": "Now look at the same two sounds as waveforms.",
    },
    {
        "n": 4,
        "title": "Which waveform is which?",
        "time": 18,
        "say": "These are the real ten-second waveforms, drawn with the same time and amplitude scales. Which one belongs to which song? You can guess, but the answer is much less obvious than it was by ear. A waveform shows amplitude over time; it does not label timbre or instrumentation for us.",
        "remember": [
            "The waveforms are different, not identical.",
            "The point is that this single visual view does not make the listening difference easy to interpret.",
        ],
        "transition": "Here is the answer, and the question behind the study.",
    },
    {
        "n": 5,
        "title": "A computer receives a waveform",
        "time": 16,
        "say": "A is The Strokes, and B is M83. A computer begins with changing sample values. It does not hear a label that says 'guitar' or 'synth'. That led to my main question: where is the difference hiding inside the signal?",
        "remember": [
            "Signal processing converts the waveform into summaries that are easier to compare.",
            "A direct neural network on raw audio is possible, but this study chose interpretable features.",
        ],
        "transition": "That question became the purpose of my project.",
    },
    {
        "n": 6,
        "title": "Purpose",
        "time": 18,
        "say": "I asked two connected questions. First, which measurable properties of audio differ across genre labels? Second, when those clues are combined, are they useful enough to recognize the label of an unseen track? The first question is statistical; the second is predictive.",
        "remember": [
            "A group difference does not automatically make a feature good for classifying individual songs.",
            "The project investigates eight broad labels in one dataset, not a universal definition of genre.",
        ],
        "transition": "I began with a public music collection called FMA Small.",
    },
    {
        "n": 7,
        "title": "The music library: FMA Small",
        "time": 25,
        "say": "FMA Small contains 8,000 MP3 clips, about 30 seconds each, balanced across eight genre labels. It also provides track information such as title, artist, genre, and the official split. I extracted my own 41 audio measurements from the clips. Six files could not be processed, so the analysis uses 7,994 rows.",
        "remember": [
            "Original corpus: 1,000 clips per genre.",
            "The project computed the 41 features; they were not taken from the FMA precomputed feature table.",
            "The opening songs are outside this dataset.",
        ],
        "transition": "What exactly did I measure from each clip?",
    },
    {
        "n": 8,
        "title": "Six kinds of sound clue",
        "time": 23,
        "say": "The 41 inputs belong to six useful families. RMS summarizes signal strength. Spectral features describe where frequency energy sits. Tempo estimates pulse. Zero-crossing rate counts rapid sign changes. Chroma pools pitch-class energy. MFCCs summarize timbral texture. Together they form a compact fingerprint, although they cannot preserve the whole song.",
        "remember": [
            "Counts: tempo 1; RMS 2; zero-crossing 2; spectral shape 8; pooled chroma 2; MFCCs 26.",
            "Most descriptors contribute a mean and standard deviation; each MFCC 1-13 also contributes both.",
            "Pooled chroma is not a direct key or harmony detector in this project.",
        ],
        "transition": "Those measurements become columns in one data row.",
    },
    {
        "n": 9,
        "title": "How a clip becomes a data row",
        "time": 27,
        "say": "Each row represents one song clip, and each numeric column represents one extracted measurement. The table shows four real FMA training clips. The dots hide 37 more feature columns. The song name helps us read the example, while the genre label is the answer used during training. Neither title nor genre is a predictor.",
        "remember": [
            "The visible inputs are tempo, RMS mean, centroid mean, and MFCC 1 mean.",
            "Track ID, title, artist, split, and genre are excluded from the 41 model inputs.",
            "MFCC values can be negative because they are transformed coefficients, not loudness measurements.",
        ],
        "transition": "Before comparing or modeling the rows, I kept the three data roles separate.",
    },
    {
        "n": 10,
        "title": "The split",
        "time": 26,
        "say": "After the six extraction failures, I had 7,994 usable clips: 6,394 for training, 800 for validation, and 800 for the final test. Artists stay within one split. This matters because the test should measure performance on unfamiliar artists, rather than recognizing the recording style of an artist already seen during training.",
        "remember": [
            "Training supports exploration and fitting; validation chooses the model; test is the final examination.",
            "There are 1,886 training artists, 219 validation artists, and 202 test artists.",
            "No artist or exact feature vector crosses split boundaries.",
        ],
        "transition": "With that split fixed, I first examined one understandable feature.",
    },
    {
        "n": 11,
        "title": "One clue: brightness",
        "time": 30,
        "say": "Spectral centroid is a rough brightness dial: it tells us where the center of spectral energy lies. In the training data, Hip-Hop has a median of 2,309 hertz, while Instrumental has 1,051 hertz. That is a clear difference in typical values, but the distributions overlap. Many individual songs still occupy the same region.",
        "remember": [
            "The Hip-Hop median is about 2.20 times the Instrumental median.",
            "This is a comparison of spectral centers; it does not mean every Hip-Hop clip sounds brighter.",
            "Dots show medians; intervals come from whole-artist bootstrap resampling.",
        ],
        "transition": "That overlap changes how every result should be interpreted.",
    },
    {
        "n": 12,
        "title": "Different centres, shared space",
        "time": 16,
        "say": "Imagine two neighborhoods with different typical houses but a shared boundary area. Genre features behave similarly. Their centers can differ, while individual songs from both genres still fall into the same acoustic region. A tendency is useful evidence, but it is not a rule for every song.",
        "remember": [
            "This Venn diagram is an analogy, not a calculated feature plot.",
            "Overlap explains why statistically detectable differences can coexist with classification errors.",
        ],
        "transition": "Genre boundaries become even clearer when we compare hard and blended borders.",
    },
    {
        "n": 13,
        "title": "Genre borders are blurry",
        "time": 14,
        "say": "Some categories can be drawn with a crisp dividing line. Music genres are closer to the blended colors: a song may share several characteristics with different styles. This is only a visual analogy, but it captures why the labels remain useful without forming perfectly separate boxes.",
        "remember": [
            "Neither panel shows the model's learned boundary or prediction probabilities.",
            "The evidence for overlap comes from the measured distributions and later confusion matrix.",
        ],
        "transition": "I still needed a formal test of whether the measured distributions differed.",
    },
    {
        "n": 14,
        "title": "Kruskal-Wallis",
        "time": 20,
        "say": "After feature extraction, I used Kruskal-Wallis on the training data. For each feature, the test ranks values and asks whether at least one of the eight genre distributions differs. I selected one clip per artist, giving 1,886 observations, so artists with many tracks could not dominate the formal comparison.",
        "remember": [
            "Kruskal-Wallis is an omnibus rank test; it does not identify which pair differs.",
            "Benjamini-Hochberg correction adjusts the 41 p-values together.",
            "The test does not prove causality and does not measure prediction accuracy.",
        ],
        "transition": "Here is what those tests found.",
    },
    {
        "n": 15,
        "title": "Are the differences real?",
        "time": 24,
        "say": "After correction, all 41 features had q-values below 0.05, so every feature showed evidence of a difference somewhere among the eight labels. The bars show rank effect size: farther right means stronger separation of the genre distributions. It is not accuracy, and significance does not remove the overlap between songs.",
        "remember": [
            "Pooled chroma has the largest displayed rank effect, about 0.21.",
            "A rank effect near zero means little separation; larger values mean stronger distribution differences.",
            "Forty-one significant tests do not mean perfect classification or that all genre pairs differ.",
        ],
        "transition": "The next question was whether the clues could recognize an unseen clip.",
    },
    {
        "n": 16,
        "title": "The machine-learning task",
        "time": 30,
        "say": "This is supervised classification. During training, each clip has 41 sound numbers and a known genre label. For an unseen clip, the model receives only the numbers and predicts one of eight labels. I compared eight fixed candidates across logistic regression, RBF SVM, Extra Trees, histogram gradient boosting, and a simple baseline.",
        "remember": [
            "Logistic regression uses comparatively simple boundaries; RBF SVM can curve them.",
            "Extra Trees combines votes from 300 randomized decision trees.",
            "The eight candidates count different fixed settings, including three logistic and two SVM settings.",
        ],
        "transition": "Validation data chose the model before I opened the final test result.",
    },
    {
        "n": 17,
        "title": "Choose the model before the final test",
        "time": 22,
        "say": "I selected the model using validation macro F1, which gives each genre equal importance. Extra Trees scored 0.500, narrowly ahead of the RBF SVM at 0.498. That small lead explains the selection for this study; it does not prove that Extra Trees is universally better. The test data remained untouched.",
        "remember": [
            "Extra Trees validation accuracy was 51.25%; validation macro F1 was 0.4998.",
            "The chosen model stayed fitted on training only and was not refitted on validation.",
            "XGBoost and LightGBM were outside the preplanned candidate set.",
        ],
        "transition": "Then I asked which information the selected model depended on.",
    },
    {
        "n": 18,
        "title": "The Jenga test",
        "time": 24,
        "say": "Imagine the fitted model as a Jenga tower. Removing a block represents scrambling one feature family across validation songs. If the tower stays standing and the score barely changes, the model relied on that family less. If the tower falls and the score drops sharply, that family was more important to this fitted model.",
        "remember": [
            "The real method is permutation importance, repeated 12 times and scored with validation macro F1.",
            "Tempo produced a mean drop of 0.0031; MFCCs produced the largest family drop, 0.1867.",
            "Importance describes model dependence. It is not causal and does not define the genre itself.",
        ],
        "transition": "The measured score drops show the full ranking.",
    },
    {
        "n": 19,
        "title": "Which clues mattered most?",
        "time": 28,
        "say": "Shuffling all 26 MFCC features reduced validation macro F1 by about 18.7 percentage points. Shuffling spectral shape reduced it by 12.8 points, and pooled chroma by 8.5. RMS, zero-crossing rate, and tempo caused smaller drops. These results show what this model used; the drops should not be added together.",
        "remember": [
            "MFCCs summarize timbral statistics; they are not notes or instruments.",
            "Related features can substitute for each other, so a small individual score does not prove irrelevance.",
            "Family sizes differ; compare dependence, not importance per feature.",
        ],
        "transition": "After selecting and interpreting the model, I gave it the final exam.",
    },
    {
        "n": 20,
        "title": "The final exam",
        "time": 34,
        "say": "On 800 held-out clips from unfamiliar artists, Extra Trees correctly labelled 338, giving 42.25 percent accuracy. With eight balanced labels, uniform random guessing would average 12.5 percent. Macro F1 was 0.420. The model found real signal, but it still made more incorrect predictions than correct ones, so this is useful evidence rather than a finished genre detector.",
        "remember": [
            "Accuracy 95% artist-bootstrap interval: 34.3% to 50.8%.",
            "Macro F1 95% interval: 0.334 to 0.454.",
            "Every test genre has 100 clips, so test accuracy also equals macro recall here.",
        ],
        "transition": "The confusion matrix shows where those errors happened.",
    },
    {
        "n": 21,
        "title": "Where the model struggles",
        "time": 32,
        "say": "Read the matrix by row: each row is the true genre and each column is the prediction. Hip-Hop had 67 percent recall. Experimental had 19 percent, and Folk had 25 percent. The largest directional error was Instrumental predicted as Folk for 31 of 100 clips. Overlap and lost musical structure are plausible explanations, but the matrix cannot prove the cause of an error.",
        "remember": [
            "Recall asks: of the clips truly in this genre, how many did the model recover?",
            "Hip-Hop was the strongest recalled class; Experimental was the weakest.",
            "The model only sees summary features, not lyrics, culture, sequence, or full arrangement.",
        ],
        "transition": "Even with those limits, the measurements can support practical tasks.",
    },
    {
        "n": 22,
        "title": "Why these clues could matter",
        "time": 22,
        "say": "Audio clues like these could support preliminary catalog tags, playlist organization, or music discovery. They could help a human manage a large collection. This project tested only eight-label genre recognition, however. It did not build a recommendation engine or evaluate a production tagging service.",
        "remember": [
            "At 42.25% test accuracy, a real deployment would require human review and testing on its own catalog.",
            "Call these potential uses, not demonstrated product outcomes.",
        ],
        "transition": "To close, return to the two songs from the beginning.",
    },
    {
        "n": 23,
        "title": "The difference was there all along",
        "time": 28,
        "say": "At the beginning, we heard that the songs were different before we could explain why. By looking deeper into the signal, part of that difference became measurable. Yet no single feature defines a genre, because the patterns overlap and combine. Genre is not a box around music. It is a pattern hidden inside the signal.",
        "remember": [
            "This is the main conclusion: measurable association, useful prediction, substantial overlap.",
            "Pause briefly before the final sentence.",
        ],
        "transition": "Before questions, I want to state the limits clearly.",
    },
    {
        "n": 24,
        "title": "Limitations",
        "time": 20,
        "say": "Four limits matter. This is one music library. The genre labels are broad and can overlap. Global summaries from up to 30 seconds lose the order and structure of musical events. Finally, macro F1 fell from 0.500 on validation to 0.420 on the test set. Another catalog needs a fresh evaluation.",
        "remember": [
            "The result is observational for this dataset and split.",
            "Further development should use training and validation, then a genuinely fresh final test set.",
        ],
        "transition": "Thank you. I am ready for your questions.",
    },
    {
        "n": 25,
        "title": "Thank you",
        "time": 6,
        "say": "Thank you for listening. I am happy to discuss the features, statistical test, model, or limitations.",
        "remember": [
            "Stop speaking and let the judges lead.",
            "Keep the repository and infographic links visible during questions.",
        ],
        "transition": "Questions and answers.",
    },
]


qa = [
    ("What is the project trying to prove?", "It does not try to prove that genre has a single physical definition. It asks whether labelled genres have measurable audio differences and whether those patterns help classify unseen clips."),
    ("Why did you use FMA Small?", "It provides a public, manageable and balanced benchmark: 8,000 clips across eight top-level genres, with metadata and official data splits."),
    ("Why are there 7,994 rows instead of 8,000?", "Six audio files failed feature extraction. I recorded those failures and used the 7,994 successfully processed clips."),
    ("What are the 41 inputs?", "One tempo value; mean and standard deviation for RMS, zero-crossing rate, centroid, bandwidth, rolloff, flatness and pooled chroma; plus mean and standard deviation for MFCCs 1 through 13."),
    ("Why does one feature type create many columns?", "A descriptor changes throughout a clip. Mean and standard deviation summarize its typical level and variability. MFCC has 13 separate coefficients, and each coefficient receives both summaries."),
    ("What do the MFCC coefficients mean?", "They are numbered components that summarize different broad patterns in the log-mel spectral envelope. They jointly describe timbre; most coefficients do not have a simple standalone meaning such as brightness or pitch."),
    ("Which library extracted the features?", "The project used librosa. It loaded mono audio at 22,050 Hz, used up to 30 seconds, and calculated tempo, spectral descriptors, chroma and 13 MFCCs."),
    ("Why use Kruskal-Wallis?", "It compares more than two groups using ranks and does not require normally distributed feature values. It was suitable for asking whether at least one of eight genre distributions differed."),
    ("Why choose one clip per artist for the statistical test?", "Artists with many clips would otherwise have more influence and make the sample look more independent than it is. One reproducibly selected clip per training artist reduces that problem."),
    ("Why correct the p-values?", "Running 41 tests increases the chance of false discoveries. Benjamini-Hochberg correction controls the expected false-discovery proportion among the results declared significant."),
    ("What does the x-axis on the Kruskal-Wallis result mean?", "It is a descriptive rank effect size. Zero means little separation, and larger values mean stronger distribution differences across genres. It is not a p-value or classification accuracy."),
    ("How can all 41 features be significant while accuracy is only 42.25%?", "A small but consistent group difference can be statistically detectable while individual observations overlap heavily. Significance concerns distributions; classification asks whether one song can be labelled correctly."),
    ("Why did Extra Trees win?", "It had the highest preplanned validation macro F1: 0.500, narrowly above the RBF SVM at 0.498. The test set did not influence that choice."),
    ("Why not XGBoost or LightGBM?", "They were outside the fixed candidate set, so I cannot claim Extra Trees is better than them. Comparing additional models on training and validation would be a reasonable extension, followed by a fresh final test."),
    ("What is macro F1?", "F1 balances precision and recall for one class. Macro F1 averages that score across all eight genres, giving every genre equal weight regardless of sample count."),
    ("Why keep artists in only one split?", "Otherwise, the model could benefit from artist-specific production or recording traits seen during training. Artist separation creates a more demanding test on unfamiliar artists."),
    ("What does the Jenga analogy represent?", "Removing a block represents shuffling a feature family across validation songs. A large score drop means the fitted model depended strongly on that information; a small drop means less dependence."),
    ("Does permutation importance show causation?", "No. It measures dependence of this fitted model on shuffled information. Correlated features can substitute for each other, and the importance values are not causal or additive."),
    ("Why was tempo relatively unimportant?", "The model's validation score barely changed when estimated tempo was shuffled. Tempo overlaps across genres, and one global estimate also misses rhythm patterns and can have half- or double-time ambiguity."),
    ("How reliable is the 42.25% result?", "It is the result on 800 held-out clips from 202 unseen artists. The artist-bootstrap 95% interval for accuracy is about 34.3% to 50.8%, so there is meaningful uncertainty."),
    ("Why did validation performance fall on the test set?", "Validation macro F1 was 0.500 and test macro F1 was 0.420. Different held-out artists and selection variability may contribute, but this study cannot identify one definite cause."),
    ("What would you improve next?", "I would add features that preserve time and musical structure, such as rhythm or segment-level representations, evaluate only on training and validation, and use a fresh held-out dataset for the final result."),
    ("Are the two opening songs part of the research data?", "No. They are an audience demonstration. Every reported statistic and model result comes from FMA Small."),
    ("What if you cannot answer a question?", "Say: 'I do not have enough evidence from this study to answer that confidently. My best interpretation is ..., but I would verify it with ... .' Do not invent a result."),
]


styles = getSampleStyleSheet()
title_style = ParagraphStyle(
    "Title",
    parent=styles["Title"],
    fontName="ArialEmbedded-Bold",
    fontSize=25,
    leading=29,
    textColor=INK,
    alignment=TA_LEFT,
    spaceAfter=10,
)
subtitle_style = ParagraphStyle(
    "Subtitle",
    parent=styles["Normal"],
    fontName="ArialEmbedded",
    fontSize=11,
    leading=15,
    textColor=MUTED,
)
section_style = ParagraphStyle(
    "Section",
    parent=styles["Heading1"],
    fontName="ArialEmbedded-Bold",
    fontSize=18,
    leading=22,
    textColor=PURPLE,
    spaceAfter=8,
)
slide_title_style = ParagraphStyle(
    "SlideTitle",
    parent=styles["Heading2"],
    fontName="ArialEmbedded-Bold",
    fontSize=13.5,
    leading=16,
    textColor=INK,
    spaceAfter=5,
)
label_style = ParagraphStyle(
    "Label",
    parent=styles["Normal"],
    fontName="ArialEmbedded-Bold",
    fontSize=8.3,
    leading=10,
    textColor=PURPLE,
    spaceBefore=2,
    spaceAfter=2,
)
say_style = ParagraphStyle(
    "Say",
    parent=styles["BodyText"],
    fontName="ArialEmbedded",
    fontSize=9.2,
    leading=12.1,
    textColor=INK,
    spaceAfter=4,
)
small_style = ParagraphStyle(
    "Small",
    parent=styles["BodyText"],
    fontName="ArialEmbedded",
    fontSize=8.1,
    leading=10.3,
    textColor=MUTED,
    leftIndent=9,
    firstLineIndent=-6,
    spaceAfter=1.5,
)
transition_style = ParagraphStyle(
    "Transition",
    parent=styles["BodyText"],
    fontName="ArialEmbedded-Italic",
    fontSize=8.5,
    leading=10.5,
    textColor=TEAL,
    leftIndent=9,
    spaceAfter=2,
)
qa_q_style = ParagraphStyle(
    "Question",
    parent=styles["Heading3"],
    fontName="ArialEmbedded-Bold",
    fontSize=10,
    leading=12,
    textColor=PURPLE,
    spaceAfter=2,
)
qa_a_style = ParagraphStyle(
    "Answer",
    parent=styles["BodyText"],
    fontName="ArialEmbedded",
    fontSize=8.8,
    leading=11.3,
    textColor=INK,
    spaceAfter=6,
)


def para(text, style):
    return Paragraph(escape(text).replace("\n", "<br/>"), style)


def slide_block(item):
    title = f"SLIDE {item['n']:02d}  {item['title']}  |  {item['time']} sec"
    flow = [
        para(title, slide_title_style),
        para("SAY", label_style),
        para(f'"{item["say"]}"', say_style),
        para("REMEMBER", label_style),
    ]
    for bullet in item["remember"]:
        flow.append(para(f"- {bullet}", small_style))
    flow.extend([
        para("TRANSITION", label_style),
        para(f'"{item["transition"]}"', transition_style),
        Spacer(1, 3),
        HRFlowable(width="100%", thickness=0.65, color=colors.HexColor("#B3B1AA")),
        Spacer(1, 5),
    ])
    return KeepTogether(flow)


def page_background(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setFillColor(PAPER)
    canvas.rect(0, 0, width, height, fill=1, stroke=0)
    canvas.setStrokeColor(INK)
    canvas.setLineWidth(0.7)
    canvas.line(12 * mm, height - 12 * mm, width - 12 * mm, height - 12 * mm)
    canvas.setFillColor(PURPLE)
    canvas.rect(16 * mm, height - 15.5 * mm, 17 * mm, 1.4 * mm, fill=1, stroke=0)
    canvas.setFillColor(MAGENTA)
    canvas.rect(33 * mm, height - 15.5 * mm, 14 * mm, 1.4 * mm, fill=1, stroke=0)
    canvas.setFillColor(RED)
    canvas.rect(47 * mm, height - 15.5 * mm, 8 * mm, 1.4 * mm, fill=1, stroke=0)
    if doc.page > 1:
        canvas.setFont("ArialEmbedded", 7.5)
        canvas.setFillColor(MUTED)
        canvas.drawString(16 * mm, 10 * mm, "Robben Wijanathan | Signals of Genres | Final rehearsal notes")
        canvas.drawRightString(width - 16 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


OUTPUT.parent.mkdir(parents=True, exist_ok=True)
doc = BaseDocTemplate(
    str(OUTPUT),
    pagesize=A4,
    rightMargin=16 * mm,
    leftMargin=16 * mm,
    topMargin=21 * mm,
    bottomMargin=17 * mm,
    title="Signals of Genres - Final Speaker Notes",
    author="Robben Wijanathan",
    subject="GLANCE 2026 presentation rehearsal notes",
)
frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="main")
doc.addPageTemplates([PageTemplate(id="notes", frames=[frame], onPage=page_background)])

story = []
story.append(Spacer(1, 20 * mm))
story.append(para("Statistically, What Makes Music Genres Different?", title_style))
story.append(para("Final speaker notes for the 25-slide GLANCE 2026 presentation", subtitle_style))
story.append(Spacer(1, 9 * mm))

summary_data = [
    ["Target", "About 9 min 17 sec, including about 20 sec of opening audio"],
    ["Main script", "Read the SAY paragraphs; the rest is preparation material"],
    ["Tone", "Calm, curious, and clear; pause after each main result"],
    ["Core message", "Genres differ in measurable patterns, but their boundaries overlap"],
]
summary_table = Table(summary_data, colWidths=[33 * mm, 132 * mm])
summary_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (0, -1), TEAL_LIGHT),
    ("BACKGROUND", (1, 0), (1, -1), colors.HexColor("#FFFDF8")),
    ("BOX", (0, 0), (-1, -1), 0.8, INK),
    ("INNERGRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#A7AAA3")),
    ("FONTNAME", (0, 0), (0, -1), "ArialEmbedded-Bold"),
    ("FONTNAME", (1, 0), (1, -1), "ArialEmbedded"),
    ("FONTSIZE", (0, 0), (-1, -1), 9),
    ("LEADING", (0, 0), (-1, -1), 12),
    ("TEXTCOLOR", (0, 0), (-1, -1), INK),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 7),
    ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ("TOPPADDING", (0, 0), (-1, -1), 6),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
]))
story.append(summary_table)
story.append(Spacer(1, 8 * mm))
story.append(para("Timing map", section_style))
timing = [
    ["Slides", "Section", "Time", "Cumulative"],
    ["1-6", "Opening and purpose", "1:46", "1:46"],
    ["7-10", "Data and feature setup", "1:41", "3:27"],
    ["11-15", "Differences and statistical test", "1:44", "5:11"],
    ["16-21", "Model, importance, and test", "2:50", "8:01"],
    ["22-25", "Meaning, close, and limits", "1:16", "9:17"],
]
timing_table = Table(timing, colWidths=[23 * mm, 85 * mm, 28 * mm, 30 * mm])
timing_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), PURPLE),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("FONTNAME", (0, 0), (-1, 0), "ArialEmbedded-Bold"),
    ("FONTNAME", (0, 1), (-1, -1), "ArialEmbedded"),
    ("FONTSIZE", (0, 0), (-1, -1), 8.5),
    ("ALIGN", (2, 1), (-1, -1), "CENTER"),
    ("BOX", (0, 0), (-1, -1), 0.6, INK),
    ("INNERGRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#B3B1AA")),
    ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#FFFDF8")),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(timing_table)
story.append(Spacer(1, 8 * mm))
story.append(para("Delivery reminders", section_style))
for text in [
    "Open both audio clips before the presentation and test their playback volume.",
    "Do not rush the figures. State the number, pause, then explain what it means.",
    "If time runs short, shorten the REMEMBER material, not the conclusion or limitations.",
    "During Q&A, separate what the project measured from what you think may explain it.",
]:
    story.append(para(f"- {text}", small_style))
story.append(PageBreak())

for index, item in enumerate(slides):
    story.append(slide_block(item))
    if index % 2 == 1 and index != len(slides) - 1:
        story.append(PageBreak())
if len(slides) % 2 == 1:
    story.append(PageBreak())

story.append(para("Mock judge Q&A", title_style))
story.append(para("Keep answers direct. Give the conclusion first, then one supporting detail.", subtitle_style))
story.append(Spacer(1, 5 * mm))
for i, (question, answer) in enumerate(qa):
    block = KeepTogether([
        para(f"Q{i + 1}. {question}", qa_q_style),
        para(answer, qa_a_style),
    ])
    story.append(block)
    if (i + 1) % 6 == 0 and i != len(qa) - 1:
        story.append(PageBreak())

story.append(PageBreak())
story.append(para("Fast factual reference", title_style))
facts = [
    ["Dataset", "FMA Small: 8,000 source clips; 7,994 successfully extracted"],
    ["Labels", "Electronic, Experimental, Folk, Hip-Hop, Instrumental, International, Pop, Rock"],
    ["Inputs", "41 signal features; no artist, title, ID, split, or genre among predictors"],
    ["Split", "6,394 train; 800 validation; 800 test; artists stay in one split"],
    ["Statistical test", "Kruskal-Wallis on 1,886 one-clip-per-artist observations; BH correction across 41 tests"],
    ["Model choice", "Extra Trees: validation macro F1 0.500; RBF SVM C=1: 0.498"],
    ["Importance", "MFCCs -18.7 pp; spectral shape -12.8 pp; pooled chroma -8.5 pp"],
    ["Final result", "338/800 correct; 42.25% accuracy; macro F1 0.420"],
    ["Strongest recall", "Hip-Hop: 67%"],
    ["Weakest recall", "Experimental: 19%; Folk: 25%"],
    ["Largest confusion", "Instrumental predicted as Folk: 31 of 100 clips"],
    ["Main conclusion", "Measurable genre patterns exist, but the distributions overlap substantially"],
]
fact_table = Table(facts, colWidths=[39 * mm, 126 * mm], repeatRows=0)
fact_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (0, -1), GOLD_LIGHT),
    ("BACKGROUND", (1, 0), (1, -1), colors.HexColor("#FFFDF8")),
    ("BOX", (0, 0), (-1, -1), 0.7, INK),
    ("INNERGRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#B3B1AA")),
    ("FONTNAME", (0, 0), (0, -1), "ArialEmbedded-Bold"),
    ("FONTNAME", (1, 0), (1, -1), "ArialEmbedded"),
    ("FONTSIZE", (0, 0), (-1, -1), 8.5),
    ("LEADING", (0, 0), (-1, -1), 11),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 6),
    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(fact_table)
story.append(Spacer(1, 9 * mm))
story.append(para("When you do not know", section_style))
story.append(para("Use this sentence: 'I do not have enough evidence from this study to answer that confidently. My best interpretation is ..., but I would verify it with ... .' This is stronger than guessing because it separates evidence from interpretation.", say_style))
story.append(Spacer(1, 7 * mm))
story.append(para("Evidence base", section_style))
story.append(para("Figures and methods were checked against the final 25-slide deck, outputs/genre_study/report.md, outputs/genre_study/results.json, outputs/genre_study/validation_models.csv, src/extract_features.py, and src/analyze_genres.py.", small_style))

doc.build(story)
print(OUTPUT)
