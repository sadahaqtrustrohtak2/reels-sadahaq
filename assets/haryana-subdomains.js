/**
 * Haryana Government Subdomains & 23 District DC Offices Section
 * Features:
 * - Subcategory Accordions with explicit [+] / [-] Expand/Collapse buttons
 * - Direct clickable cards navigating to https://<subdomain>.sadahaq.org
 * - Indian Tricolor styling matching sadahaq.org
 */

(function () {
  const DEPARTMENTS = [
    {
      id: "foodsupply",
      subdomain: "foodsupply.sadahaq.org",
      url: "https://foodsupply.sadahaq.org",
      nameHi: "खाद्य, नागरिक आपूर्ति एवं उपभोक्ता मामले",
      nameEn: "Food, Civil Supplies & Consumer Affairs",
      descHi: "राशन कार्ड, पीडीएस वितरण, उचित मूल्य दुकान व एमएसपी खरीद परिपत्र",
      icon: "🌾",
      badge: "राशन व आपूर्ति",
      tag: "PDS / Rations"
    },
    {
      id: "wcd",
      subdomain: "wcd.sadahaq.org",
      url: "https://wcd.sadahaq.org",
      nameHi: "महिला एवं बाल विकास विभाग (WCD)",
      nameEn: "Women & Child Development Department",
      descHi: "आंगनवाड़ी, पोषण अभियान, लाडली, मातृत्व वंदना व बाल संरक्षण योजनाएं",
      icon: "👩‍👧",
      badge: "महिला व बाल",
      tag: "Women & Child"
    },
    {
      id: "education",
      subdomain: "education.sadahaq.org",
      url: "https://education.sadahaq.org",
      nameHi: "विद्यालय शिक्षा विभाग (School Education)",
      nameEn: "Department of School Education",
      descHi: "दैनिक विभागीय आदेश, शिक्षक पदोन्नति, छात्रवृत्ति एवं शैक्षणिक निर्देश",
      icon: "📚",
      badge: "शिक्षा विभाग",
      tag: "Education"
    },
    {
      id: "huda",
      subdomain: "huda.sadahaq.org",
      url: "https://huda.sadahaq.org",
      nameHi: "हरियाणा शहरी विकास प्राधिकरण (HSVP / HUDA)",
      nameEn: "Haryana Shehri Vikas Pradhikaran",
      descHi: "शहरी आवासीय प्लॉट, संपदा नियम, सीए नागरिक सेवाएं व आवंटन आदेश",
      icon: "🏙️",
      badge: "शहरी विकास",
      tag: "Urban Dev"
    },
    {
      id: "power",
      subdomain: "power.sadahaq.org",
      url: "https://power.sadahaq.org",
      nameHi: "हरियाणा बिजली निगम (HPGCL / UHBVN / DHBVN)",
      nameEn: "Haryana Power Utilities & Discoms",
      descHi: "विद्युत उत्पादन, वितरण टैरिफ, बिजली कनेक्शन नियम व बिलिंग परिपत्र",
      icon: "⚡",
      badge: "बिजली निगम",
      tag: "Power & Energy"
    },
    {
      id: "socialjustice",
      subdomain: "socialjustice.sadahaq.org",
      url: "https://socialjustice.sadahaq.org",
      nameHi: "सामाजिक न्याय एवं अधिकारिता निदेशालय",
      nameEn: "Directorate of Social Justice & Empowerment",
      descHi: "वृद्धावस्था पेंशन, दिव्यांग कल्याण, विधवा सहायता व सामाजिक सुरक्षा",
      icon: "🤝",
      badge: "सामाजिक सुरक्षा",
      tag: "Social Welfare"
    },
    {
      id: "mandiboard",
      subdomain: "mandiboard.sadahaq.org",
      url: "https://mandiboard.sadahaq.org",
      nameHi: "हरियाणा राज्य कृषि विपणन बोर्ड (HSAMB मंडी)",
      nameEn: "State Agricultural Marketing Board",
      descHi: "अनाज मंडी लाइसेंस, फसल खरीद अधिसूचना, विपणन शुल्क व किसान पोर्टल",
      icon: "🚜",
      badge: "अनाज मंडी",
      tag: "Mandi Board"
    },
    {
      id: "chiefsecretary",
      subdomain: "chiefsecretary.sadahaq.org",
      url: "https://chiefsecretary.sadahaq.org",
      nameHi: "मुख्य सचिव कार्यालय (Chief Secretary)",
      nameEn: "Office of the Chief Secretary to Govt",
      descHi: "आधिकारिक राज्य राजपत्र, सेवा नियमावली, स्थानांतरण व नीतिगत आदेश",
      icon: "🏛️",
      badge: "राज्य राजपत्र",
      tag: "Chief Secretary"
    },
    {
      id: "police",
      subdomain: "police.sadahaq.org",
      url: "https://police.sadahaq.org",
      nameHi: "हरियाणा पुलिस नागरिक सेवा पोर्टल",
      nameEn: "Haryana Police Citizen Services",
      descHi: "चरित्र सत्यापन, शिकायत ट्रैकिंग, शस्त्र लाइसेंस व आपातकालीन सेवाएं",
      icon: "👮",
      badge: "नागरिक सुरक्षा",
      tag: "Police Services"
    },
    {
      id: "transport",
      subdomain: "transport.sadahaq.org",
      url: "https://transport.sadahaq.org",
      nameHi: "हरियाणा राज्य परिवहन (Haryana Roadways)",
      nameEn: "Haryana State Transport / Roadways",
      descHi: "रोडवेज बस समय सारिणी, पास सुविधा, वाहन परमिट व सारथी दिशा-निर्देश",
      icon: "🚌",
      badge: "हरियाणा रोडवेज",
      tag: "Transport"
    },
    {
      id: "health",
      subdomain: "health.sadahaq.org",
      url: "https://health.sadahaq.org",
      nameHi: "स्वास्थ्य एवं परिवार कल्याण विभाग",
      nameEn: "Department of Health & Family Welfare",
      descHi: "आयुष्मान आरोग्य मंदिर, अस्पताल निर्देशिका, जन स्वास्थ्य आदेश व दवाएं",
      icon: "🏥",
      badge: "स्वास्थ्य सेवा",
      tag: "Healthcare"
    },
    {
      id: "pollution",
      subdomain: "pollution.sadahaq.org",
      url: "https://pollution.sadahaq.org",
      nameHi: "हरियाणा राज्य प्रदूषण नियंत्रण बोर्ड (HSPCB)",
      nameEn: "State Pollution Control Board",
      descHi: "पर्यावरण अनापत्ति (NOC), ईटीपी मानक, औद्योगिक अनुमति व अपशिष्ट नियम",
      icon: "🌱",
      badge: "प्रदूषण नियंत्रण",
      tag: "Pollution Control"
    },
    {
      id: "rural",
      subdomain: "rural.sadahaq.org",
      url: "https://rural.sadahaq.org",
      nameHi: "ग्रामीण विकास एवं पंचायत विभाग",
      nameEn: "Rural Development & Panchayats",
      descHi: "मनरेगा कार्य, ग्राम पंचायत निधि, ग्रामीण आवास व विकास कार्य आदेश",
      icon: "🏡",
      badge: "ग्रामीण विकास",
      tag: "Rural & Panchayat"
    },
    {
      id: "election",
      subdomain: "election.sadahaq.org",
      url: "https://election.sadahaq.org",
      nameHi: "मुख्य निर्वाचन अधिकारी (Chief Electoral Officer)",
      nameEn: "Chief Electoral Officer (CEO), Haryana",
      descHi: "मतदाता सूची, वोटर कार्ड संशोधन, चुनाव अधिसूचना व मतदान केंद्र सूची",
      icon: "🗳️",
      badge: "निर्वाचन आयोग",
      tag: "Elections"
    },
    {
      id: "hssc",
      subdomain: "hssc.sadahaq.org",
      url: "https://hssc.sadahaq.org",
      nameHi: "हरियाणा कर्मचारी चयन आयोग (HSSC)",
      nameEn: "Haryana Staff Selection Commission",
      descHi: "ग्रुप सी व डी भर्ती विज्ञापन, सीईटी परीक्षा परिणाम व दस्तावेज जांच",
      icon: "🎓",
      badge: "कर्मचारी चयन",
      tag: "Recruitments"
    },
    {
      id: "hafed",
      subdomain: "hafed.sadahaq.org",
      url: "https://hafed.sadahaq.org",
      nameHi: "हैफेड कृषि उत्पाद एवं आपूर्ति संघ (HAFED)",
      nameEn: "HAFED Cooperative Federation",
      descHi: "खाद्य उत्पाद, बीज-उर्वरक आपूर्ति, समर्थन मूल्य भंडारण व खरीद नियम",
      icon: "📦",
      badge: "हैफेड आपूर्ति",
      tag: "Agro Supply"
    },
    {
      id: "hareda",
      subdomain: "hareda.sadahaq.org",
      url: "https://hareda.sadahaq.org",
      nameHi: "नवीन एवं नवीकरणीय ऊर्जा विभाग (HAREDA)",
      nameEn: "Department of New & Renewable Energy",
      descHi: "सोलर पंप योजना, रूफटॉप सोलर सब्सिडी, बायोगैस व हरित ऊर्जा निर्देश",
      icon: "☀️",
      badge: "सौर व हरित ऊर्जा",
      tag: "Renewable Energy"
    },
    {
      id: "msme",
      subdomain: "msme.sadahaq.org",
      url: "https://msme.sadahaq.org",
      nameHi: "उद्योग एवं वाणिज्य विभाग (MSME Haryana)",
      nameEn: "Department of Industries & Commerce",
      descHi: "सूक्ष्म एवं मध्यम उद्यम सब्सिडी, सिंगल विंडो क्लीयरेंस व क्लस्टर योजना",
      icon: "🏭",
      badge: "उद्योग व व्यापार",
      tag: "MSME / Industry"
    }
  ];

  const DISTRICTS = [
    { id: "rohtakdcoffice", name: "रोहतक (Rohtak)", subdomain: "rohtakdcoffice.sadahaq.org", desc: "कलेक्ट्रेट दरें, तहसील रजिस्ट्री, जन शिकायत व जिला प्रशासन रोहतक" },
    { id: "gurugramdcoffice", name: "गुरुग्राम (Gurugram)", subdomain: "gurugramdcoffice.sadahaq.org", desc: "कलेक्ट्रेट दरें, नगर निगम समन्वय, नागरिक सेवाएं व जिला प्रशासन गुरुग्राम" },
    { id: "hisardcoffice", name: "हिसार (Hisar)", subdomain: "hisardcoffice.sadahaq.org", desc: "कलेक्ट्रेट दरें, कृषि-मंडी प्रशासन, जन स्वास्थ्य व जिला प्रशासन हिसार" },
    { id: "faridabaddcoffice", name: "फरीदाबाद (Faridabad)", subdomain: "faridabaddcoffice.sadahaq.org", desc: "औद्योगिक समन्वय, कलेक्ट्रेट दरें, नगर निगम व जिला प्रशासन फरीदाबाद" },
    { id: "karnaldcoffice", name: "करनाल (Karnal)", subdomain: "karnaldcoffice.sadahaq.org", desc: "सीएम सिटी प्रशासनिक आदेश, राजस्व रिकॉर्ड व जिला प्रशासन करनाल" },
    { id: "panipatdcoffice", name: "पानीपत (Panipat)", subdomain: "panipatdcoffice.sadahaq.org", desc: "टेक्सटाइल उद्योग समन्वय, कलेक्ट्रेट दरें व जिला प्रशासन पानीपत" },
    { id: "sonipatdcoffice", name: "सोनीपत (Sonipat)", subdomain: "sonipatdcoffice.sadahaq.org", desc: "औद्योगिक व शिक्षा हब, राजस्व परिपत्र व जिला प्रशासन सोनीपत" },
    { id: "ambaladcoffice", name: "अंबाला (Ambala)", subdomain: "ambaladcoffice.sadahaq.org", desc: "रेलवे समन्वय, कलेक्ट्रेट दरें, स्वास्थ्य केंद्र व जिला प्रशासन अंबाला" },
    { id: "bhiwanidcoffice", name: "भिवानी (Bhiwani)", subdomain: "bhiwanidcoffice.sadahaq.org", desc: "शिक्षा बोर्ड समन्वय, जन स्वास्थ्य, ग्रामीण विकास व जिला प्रशासन भिवानी" },
    { id: "sirsadcoffice", name: "सिरसा (Sirsa)", subdomain: "sirsadcoffice.sadahaq.org", desc: "सीमावर्ती जिला प्रशासन, कृषि मंडी परिपत्र व कलेक्ट्रेट दरें सिरसा" },
    { id: "jinddcoffice", name: "जींद (Jind)", subdomain: "jinddcoffice.sadahaq.org", desc: "हार्ट ऑफ हरियाणा प्रशासनिक परिपत्र, कलेक्ट्रेट दरें व जिला प्रशासन जींद" },
    { id: "jhajjardcoffice", name: "झज्जर (Jhajjar)", subdomain: "jhajjardcoffice.sadahaq.org", desc: "बहादुरगढ़ औद्योगिक क्षेत्र, कलेक्ट्रेट दरें व जिला प्रशासन झज्जर" },
    { id: "rewaridcoffice", name: "रेवाड़ी (Rewari)", subdomain: "rewaridcoffice.sadahaq.org", desc: "बावल औद्योगिक कॉरिडोर, कलेक्ट्रेट दरें व जिला प्रशासन रेवाड़ी" },
    { id: "yamunanagardcoffice", name: "यमुनानगर (Yamunanagar)", subdomain: "yamunanagardcoffice.sadahaq.org", desc: "प्लाईवुड उद्योग, खनिज खनन, कलेक्ट्रेट दरें व जिला प्रशासन यमुनानगर" },
    { id: "panchkuladcoffice", name: "पंचकूला (Panchkula)", subdomain: "panchkuladcoffice.sadahaq.org", desc: "राज्य मुख्यालय समन्वय, कलेक्ट्रेट दरें व जिला प्रशासन पंचकूला" },
    { id: "kurukshetradcoffice", name: "कुरुक्षेत्र (Kurukshetra)", subdomain: "kurukshetradcoffice.sadahaq.org", desc: "धार्मिक पर्यटन समन्वय, विकास बोर्ड, कलेक्ट्रेट दरें व जिला प्रशासन कुरुक्षेत्र" },
    { id: "kaithaldcoffice", name: "कैथल (Kaithal)", subdomain: "kaithaldcoffice.sadahaq.org", desc: "धान मंडी विपणन, कलेक्ट्रेट दरें, जन शिकायत व जिला प्रशासन कैथल" },
    { id: "palwaldcoffice", name: "पलवल (Palwal)", subdomain: "palwaldcoffice.sadahaq.org", desc: "केएमपी कॉरिडोर, कलेक्ट्रेट दरें, राजस्व रिकॉर्ड व जिला प्रशासन पलवल" },
    { id: "fatehabaddcoffice", name: "फतेहाबाद (Fatehabad)", subdomain: "fatehabaddcoffice.sadahaq.org", desc: "परमाणु ऊर्जा समन्वय, कलेक्ट्रेट दरें, ग्रामीण विकास व जिला प्रशासन फतेहाबाद" },
    { id: "mahendragarhdcoffice", name: "महेंद्रगढ़ (Mahendragarh)", subdomain: "mahendragarhdcoffice.sadahaq.org", desc: "नारनौल प्रशासनिक मुख्यालय, कलेक्ट्रेट दरें व जिला प्रशासन महेंद्रगढ़" },
    { id: "nuhdcoffice", name: "नूंह / मेवात (Nuh)", subdomain: "nuhdcoffice.sadahaq.org", desc: "मेवात विकास प्राधिकरण समन्वय, कलेक्ट्रेट दरें व जिला प्रशासन नूंह" },
    { id: "charkhidadridcoffice", name: "चरखी दादरी (Charkhi Dadri)", subdomain: "charkhidadridcoffice.sadahaq.org", desc: "खनन व ग्रामीण विकास समन्वय, कलेक्ट्रेट दरें व जिला प्रशासन चरखी दादरी" },
    { id: "hansidcoffice", name: "हांसी (Hansi)", subdomain: "hansidcoffice.sadahaq.org", desc: "पुलिस जिला एवं उपमंडल प्रशासनिक आदेश, कलेक्ट्रेट दरें व नागरिक सेवाएं" }
  ];

  let deptsExpanded = true;
  let distsExpanded = true;

  function renderCard(item, isDistrict) {
    const url = item.url || `https://${item.subdomain}`;
    return `
      <a href="${url}" target="_blank" rel="noopener noreferrer" 
         class="hry-card group block p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#FF671F] hover:shadow-xl transition-all duration-200 relative overflow-hidden flex flex-col justify-between text-left no-underline">
        <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FF671F] via-amber-400 to-[#046A38] opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div>
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <span class="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
              ${item.icon || (isDistrict ? "🏛️" : "🏢")}
            </span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/60 uppercase tracking-wide">
              ${isDistrict ? "DC Office" : (item.tag || "Official")}
            </span>
          </div>
          <h4 class="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-[#FF671F] transition-colors leading-snug">
            ${isDistrict ? item.name : item.nameHi}
          </h4>
          ${!isDistrict && item.nameEn ? `<div class="text-[11px] font-medium text-slate-500 mt-0.5">${item.nameEn}</div>` : ''}
          <p class="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-2">
            ${isDistrict ? item.desc : item.descHi}
          </p>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span class="text-[11px] font-mono font-semibold text-orange-700 bg-orange-50 px-2 py-1 rounded-md border border-orange-100 truncate max-w-[200px]">
            ${item.subdomain}
          </span>
          <span class="inline-flex items-center gap-1 text-xs font-bold text-[#FF671F] group-hover:text-emerald-700 transition-colors">
            प्रवेश करें →
          </span>
        </div>
      </a>
    `;
  }

  function renderSection() {
    return `
      <section id="haryana-govt-subdomains" class="py-14 sm:py-20 bg-gradient-to-b from-orange-50/50 via-white to-emerald-50/40 border-t-4 border-[#FF671F]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          
          <!-- Header with Tricolor Accent -->
          <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-xs sm:text-sm font-black text-orange-800 uppercase tracking-wider mb-3 shadow-xs">
              <span class="w-2 h-2 rounded-full bg-[#046A38] animate-pulse"></span>
              <span>हरियाणा सरकार डिजिटल नेटवर्क • Government of Haryana</span>
            </div>
            <h2 class="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              हरियाणा सरकार: <span class="text-[#FF671F]">समर्पित विभागीय</span> एवं <span class="text-[#046A38]">२३ जिला पोर्टल</span>
            </h2>
            <p class="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              हरियाणा के सभी प्रमुख मंत्रालयों, बोर्डों एवं २३ जिला उपायुक्त (DC) कार्यालयों के आधिकारिक दस्तावेज, राजपत्र, अधिसूचनाएं एवं नागरिक सेवाएं अब अपने समर्पित सबडोमेन पर सीधे उपलब्ध हैं।
            </p>

            <!-- Search within subdomains -->
            <div class="mt-6 max-w-md mx-auto relative">
              <input type="text" id="hry-filter-input" placeholder="किसी भी विभाग या जिले को खोजें (उदा. rohtak, food, wcd, hisar)..." 
                     class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF671F] focus:border-[#FF671F] bg-white shadow-xs" />
              <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            </div>
          </div>

          <div class="space-y-8">
            
            <!-- 🏢 SUBCATEGORY 1: STATE DEPARTMENTS & BOARDS -->
            <div class="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden transition-all duration-200">
              <div class="w-full px-5 sm:px-7 py-4 sm:py-5 flex items-center justify-between bg-gradient-to-r from-orange-50 via-white to-orange-50/40 border-b border-orange-100 cursor-pointer"
                   id="hry-toggle-depts">
                <div class="flex items-center gap-3.5 sm:gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-[#FF671F]/10 border border-[#FF671F]/20 flex items-center justify-center text-2xl shrink-0 shadow-xs">
                    🏢
                  </div>
                  <div>
                    <div class="flex items-center gap-2.5 flex-wrap">
                      <h3 class="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                        हरियाणा राज्य मंत्रालय, विभाग एवं बोर्ड
                      </h3>
                      <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200">
                        18 Portals
                      </span>
                    </div>
                    <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
                      State Departments, Boards, Renewable Energy, Utilities & Statutory Commissions
                    </p>
                  </div>
                </div>
                
                <!-- Display as + - toggle button -->
                <button type="button" class="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-orange-100/80 hover:bg-orange-200 text-orange-900 font-extrabold text-sm border border-orange-200 transition-all cursor-pointer">
                  <span id="hry-depts-icon" class="text-lg font-black leading-none">${deptsExpanded ? "−" : "+"}</span>
                  <span id="hry-depts-label" class="hidden sm:inline text-xs uppercase tracking-wide font-black">${deptsExpanded ? "Collapse" : "Expand"}</span>
                </button>
              </div>

              <div id="hry-depts-content" class="p-5 sm:p-7 bg-slate-50/40 ${deptsExpanded ? "" : "hidden"}">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" id="hry-depts-grid">
                  ${DEPARTMENTS.map(d => renderCard(d, false)).join("")}
                </div>
              </div>
            </div>

            <!-- 🏛️ SUBCATEGORY 2: ALL 23 DISTRICT DC OFFICES -->
            <div class="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden transition-all duration-200">
              <div class="w-full px-5 sm:px-7 py-4 sm:py-5 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-white to-emerald-50/40 border-b border-emerald-100 cursor-pointer"
                   id="hry-toggle-dists">
                <div class="flex items-center gap-3.5 sm:gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-[#046A38]/10 border border-[#046A38]/20 flex items-center justify-center text-2xl shrink-0 shadow-xs">
                    🏛️
                  </div>
                  <div>
                    <div class="flex items-center gap-2.5 flex-wrap">
                      <h3 class="text-base sm:text-xl font-black text-slate-900 tracking-tight">
                        हरियाणा के सभी २३ जिला उपायुक्त (DC Office) पोर्टल
                      </h3>
                      <span class="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        23 Districts
                      </span>
                    </div>
                    <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
                      All 23 Deputy Commissioner Offices, Collector Rates, Tehsil Registries & Grievances
                    </p>
                  </div>
                </div>

                <!-- Display as + - toggle button -->
                <button type="button" class="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-100/80 hover:bg-emerald-200 text-emerald-900 font-extrabold text-sm border border-emerald-200 transition-all cursor-pointer">
                  <span id="hry-dists-icon" class="text-lg font-black leading-none">${distsExpanded ? "−" : "+"}</span>
                  <span id="hry-dists-label" class="hidden sm:inline text-xs uppercase tracking-wide font-black">${distsExpanded ? "Collapse" : "Expand"}</span>
                </button>
              </div>

              <div id="hry-dists-content" class="p-5 sm:p-7 bg-slate-50/40 ${distsExpanded ? "" : "hidden"}">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" id="hry-dists-grid">
                  ${DISTRICTS.map(d => renderCard(d, true)).join("")}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    `;
  }

  function mountSection() {
    if (document.getElementById("haryana-govt-subdomains")) return;

    // Prefer inserting before legal citations or all-apps or before footer
    const targetAnchor = 
      document.getElementById("legal-citations") || 
      document.getElementById("all-apps") || 
      document.getElementById("cm-window") || 
      document.querySelector("footer");

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = renderSection();
    const sectionEl = tempDiv.firstElementChild;

    if (targetAnchor && targetAnchor.parentNode) {
      targetAnchor.parentNode.insertBefore(sectionEl, targetAnchor);
    } else {
      document.body.appendChild(sectionEl);
    }

    // Attach Toggle Listeners
    const toggleDepts = document.getElementById("hry-toggle-depts");
    if (toggleDepts) {
      toggleDepts.addEventListener("click", () => {
        deptsExpanded = !deptsExpanded;
        const content = document.getElementById("hry-depts-content");
        const icon = document.getElementById("hry-depts-icon");
        const label = document.getElementById("hry-depts-label");
        if (content) content.classList.toggle("hidden", !deptsExpanded);
        if (icon) icon.innerText = deptsExpanded ? "−" : "+";
        if (label) label.innerText = deptsExpanded ? "Collapse" : "Expand";
      });
    }

    const toggleDists = document.getElementById("hry-toggle-dists");
    if (toggleDists) {
      toggleDists.addEventListener("click", () => {
        distsExpanded = !distsExpanded;
        const content = document.getElementById("hry-dists-content");
        const icon = document.getElementById("hry-dists-icon");
        const label = document.getElementById("hry-dists-label");
        if (content) content.classList.toggle("hidden", !distsExpanded);
        if (icon) icon.innerText = distsExpanded ? "−" : "+";
        if (label) label.innerText = distsExpanded ? "Collapse" : "Expand";
      });
    }

    // Real-time keyword filter
    const filterInput = document.getElementById("hry-filter-input");
    if (filterInput) {
      filterInput.addEventListener("input", (e) => {
        const q = e.target.value.toLowerCase().trim();
        document.querySelectorAll(".hry-card").forEach(card => {
          const text = card.innerText.toLowerCase();
          card.style.display = text.includes(q) ? "" : "none";
        });
      });
    }
  }

  // Run on load and observe DOM in case React mounts asynchronously
  function init() {
    mountSection();
    const observer = new MutationObserver(() => {
      if (!document.getElementById("haryana-govt-subdomains")) {
        mountSection();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
