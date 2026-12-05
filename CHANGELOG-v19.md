# BornoMotion v19 — পরিবর্তন

## Multi-AI Workspace ধাপ ২–৬
- Tools থেকে “Multi-AI Workspace” প্রবেশপথ; নিচের navigation আগের মতোই ৫টি।
- Provider registry-র শেষে Venice AI, OpenAI ও xAI Grok যোগ হয়েছে; বিদ্যমান ১২ provider ও তাদের ক্রম অপরিবর্তিত।
- আলাদা Workspace Chat: provider/model বাছাই, একাধিক conversation, rename, delete, copy, regenerate ও stop।
- Model Explorer: search, provider filter, favorite, Workspace default ও refresh; metadata না থাকলে “তথ্য নেই”।
- Arena: Classic ২–৩ model ও Multi সর্বোচ্চ ৮ model, parallel উত্তর, আলাদা error/time, copy, retry ও cancel।
- Answer Comparison: পছন্দের উত্তর, reviewer review, consolidated উত্তর, evaluator নাম, সতর্কতা ও text export।
- Workspace ডিফল্টে ফ্রি model বাছে; paid model চালানোর আগে নিশ্চিতকরণ চায়।

## Spinner fix
- আপডেট-চেকের “কোনো নতুন আপডেট নেই” / “নতুন আপডেট আছে” / ব্যর্থ মেসেজে spinner থামে।
- ডিফল্টে ফেরানো, key ছাড়া AI চালানো ও PDF পড়া না গেলেও spinner আটকে থাকে না।

## সীমাবদ্ধতা
- আসল key দিয়ে Venice/OpenAI/xAI live Test ও ফোনে যাচাই বাকি।
- Anthropic adapter, Usage/Cost, Custom Provider, Ollama, streaming ও Send to Editor এই সংস্করণে নেই।
