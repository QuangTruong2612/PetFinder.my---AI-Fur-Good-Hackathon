# SeenPaws — AI-Powered Invisible Pet Rescue & Micro-Sponsorships

![1797579437011](image/README/1797579437011.png)

> **PetFinder.my — AI Fur Good Hackathon** | **License:** MIT (Code & Models) / CC BY 4.0 (Reports)
> Turning everyday pet affection into quantified **$2–$6 micro-sponsorships** with **100% browser-side AI** (`$0.00/mo` inference cost).

---

## 1. Why SeenPaws?

Across **14,993 historical PetFinder.my listings**, **27.99% (4,197 pets)** remain unadopted after 100+ days (`AdoptionSpeed == 4`). Passive _"Donate Now"_ buttons fail because of compassion fatigue and lack of tangible feedback. **SeenPaws** turns browsing into action using four behavioral triggers powered by real ML:

1. **Curiosity & Identifiable Empathy:** A Polaroid _Mystery Spotlight_ card and plain-language **SHAP** explanations (_"Mature age (8 months)"_, _"Low photo count (1 photo)"_) invite visitors to discover overlooked stories.
2. **Self-Efficacy (_What-If Uplift_) & _Goal-Gradient_:** Calibrated LightGBM models show how $2–$6 unlocks missing vaccines or photo spotlights, highlighting pets **$2–$3 away from completing their care goal**.
3. **Converting "Can't Adopt" Regret:** Every profile offers _"Can't adopt today? Sponsor their wait"_ one-time micro-packages with zero subscription friction.
4. **Pride Over Guilt (_Pet Twin_ & _Warm Glow_):** Pet owners upload a photo of their own dog or cat privately in the browser (`MobileNetV3-Small` ONNX), find their closest shelter lookalike, and _"Gift in [Your Pet]'s Name ($3)"_—receiving a keepsake Polaroid Guardian Card and real-time readiness update.

![1797579463488](image/README/1797579463488.png)

---

## 2. Repository Structure

```text
PetFinder.my---AI-Fur-Good-Hackathon/
├── kaggle-code/
│   ├── 01_eda_and_validation_setup.ipynb       # Full EDA, RescuerID leakage proof & 5-fold GroupCV split
│   ├── 02_tabular_invisible_and_uplift.ipynb   # Baseline vs Monotone LightGBM, Platt calibration, SHAP, Isolation Forest, m2cgen JS export
│   └── 03_vision_pet_twin_and_pawpularity.ipynb# Dual-head MobileNetV3-Small (Pawpularity + Pet Twin), ONNX & int8 embeddings
├── web/                                        # Next.js 15 + React 19 + Tailwind v4 static web application
│   ├── public/models/                          # Browser JS models (lgbm_*.js), ONNX models & ImageNet labels
│   ├── public/data/                            # 2.03 MB Gzip precomputed index + 1.88 MB int8 embeddings
│   ├── public/pet-images/                      # 1,200 curated real shelter thumbnails
│   └── src/                                    # UI components, client-side inference engines & Bot Guard
├── report/
│   ├── SeenPaws_Writeup.pdf                    # Illustrated technical writeup (PDF)
│   ├── kaggle_writeup.md                       # Full Kaggle Writeup (1,324 words)
│   ├── project_description_short.md            # Rich-text-safe Kaggle Project Description (766 words)
│   ├── 01_eda_summary.md / 02_tabular_training_report.md / 03_vision_training_report.md
│   └── figures/                                # Validation, calibration, SHAP, error analysis & vision plots
├── LICENSE                                     # MIT License
└── PLAN.md                                     # Project roadmap & competition compliance notes
```

---

## 3. Data Strategy & Validation Results

- **100% Real PetFinder Data:** Uses strictly `PetFinder Adoption Prediction` (`14,993` train listings + `train_sentiment` + `train_metadata`) and `PetFinder Pawpularity Contest` (`9,912` images). **Zero external training data, zero synthetic telemetry, and zero live scraping.**
- **Leak-Free Validation:** Train (`5,595` rescuers) and test (`1,518` rescuers) have **0% `RescuerID` overlap**. All evaluations use a locked **5-fold `StratifiedGroupKFold(groups=RescuerID)`**.

| Component                                         | Baseline                        | SeenPaws Model                                                                    | Deployment Footprint                         |
| :------------------------------------------------ | :------------------------------ | :-------------------------------------------------------------------------------- | :------------------------------------------- |
| **Invisible Risk (`AdoptionSpeed == 4`)** | LogReg ROC-AUC `0.7472`       | **Monotone LightGBM `0.7655`** (Brier `0.1653`)                         | `lgbm_invisible.js` (`552.9 KB`)         |
| **30-Day Odds (`AdoptionSpeed <= 2`)**    | LogReg ROC-AUC `0.6786`       | **Monotone LightGBM `0.6915`** (Brier `0.2221`)                         | `lgbm_adopted30.js` (`571.2 KB`)         |
| **Pawpularity Visual Appeal**               | Ridge (12 flags) RMSE `21.01` | **`MobileNetV3-Small` RMSE `19.21`**                                    | `mobilenetv3_seenpaws.onnx` (`4.74 MB`)  |
| **Pet Twin Retrieval (`Species@5`)**      | Zero-shot ImageNet `0.8944`   | **Fine-tuned `0.9577`** (`+6.33 pp`)                                    | `pet_embeddings_i8.bin` (`1.88 MB`)      |
| **Open-World Non-Pet Gate**                 | Closed-world Dog/Cat            | **ImageNet-1K Pet Gate** (`95.33%` pass @ `>=0.12`, non-pets `<0.04`) | `mobilenetv3_pet_gate.onnx` (`10.19 MB`) |
| **Listing Integrity Guard**                 | —                              | **Unsupervised `IsolationForest`** (`14,107` verified / `886` review) | Precomputed + live JS rules                  |

---

## 4. Unit Economics (1,000 Monthly Active Users)

- **Static Hosting & CDN (`web/out/`):** `$0.00 – $1.50 / month` on Cloudflare Pages / Vercel Free Tier (`48.26 MB` total static export, max single file `14.16 MB` — under Cloudflare Pages' `25 MB` limit).
- **AI Inference Cost:** **`$0.00 / month`** (all tabular, vision ONNX, and anti-bot checks run inside the visitor's browser).
- **Projected Impact:** At `2.5%` conversion and `$4` average micro-gift (`$100.00/mo`), **`~98.5%`** remains before payment processing fees (**`~88%`** net to shelters after standard Stripe fees in production).

---

## 5. Quickstart (Run Locally or Build Static Export)

### Web Application (`web/`)

Requirements: **Node.js 20+** and **npm**.

```bash
cd web
npm install

# Run local development server (http://localhost:3000)
npm run dev

# Build static production bundle into web/out/ (ready for Cloudflare Pages / Vercel)
npm run build
```

### Reproducing the Notebooks (`kaggle-code/`)

1. Place the two official Kaggle datasets under `data/petfinder-adoption-prediction/` and `data/petfinder-pawpularity-score/` (or attach both datasets directly in a Kaggle Notebook).
2. Run in order:
   - `kaggle-code/01_eda_and_validation_setup.ipynb`
   - `kaggle-code/02_tabular_invisible_and_uplift.ipynb`
   - `kaggle-code/03_vision_pet_twin_and_pawpularity.ipynb` (GPU recommended)

All notebooks auto-detect **Local**, **Google Colab**, and **Kaggle (`/kaggle/input/...`)** environments without manual path changes.

---

## 6. License

- **Code, Web App & Models:** [MIT License](LICENSE)
- **Written Documentation & Reports:** Creative Commons Attribution 4.0 International (CC BY 4.0)
