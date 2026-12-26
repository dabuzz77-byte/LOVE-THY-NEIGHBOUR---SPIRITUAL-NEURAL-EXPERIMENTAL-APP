import { refreshTeachingSupport, offerDesktopVideoFiles, releaseDesktopVideoFiles } from './teaching-support.js?v=1';
import {lessonScope} from './lesson-scope.js?v=source-verification';
// Shared by the desktop studio and the public edition. No account or network storage.
const key = 'neural.reader.v1';
const normalize = value => String(value ?? '').normalize('NFKD').toLowerCase()
  .replace(/\p{M}/gu,'').replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const icons = {
  save:'M6 3h12v18l-6-4-6 4V3Z', search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  read:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
  top:'M5 12l7-7 7 7M12 5v15', back:'M9 4l-6 6 6 6M3 10h12a6 6 0 0 1 6 6v3',
  list:'M3 5h18M3 12h18M3 19h18'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
function readPreferences(){
  try{
    const value=JSON.parse(localStorage.getItem(key));
    return {saved:new Set(Array.isArray(value?.saved)?value.saved.filter(x=>typeof x==='string'):[]),focus:value?.focus===true,large:value?.large===true,lastLesson:typeof value?.lastLesson==='string'?value.lastLesson:null};
  }catch{return {saved:new Set(),focus:false,large:false,lastLesson:null};}
}
export function installReader(descriptions){
  const nav=document.getElementById('nav'), main=document.querySelector('body > main');
  if(!nav || !main || document.getElementById('studyTools'))return;
  const body=document.body, aside=nav.parentElement, content=document.getElementById('content');
  const header=main.querySelector(':scope > header');
  const small=matchMedia('(max-width:850px)');
  const rows=[...nav.querySelectorAll('button[data-view]')].map(button=>{
    const id=button.dataset.view, name=button.textContent.trim();
    return {id,button,name,text:normalize([id,name,...(descriptions[id]||[])].join(' '))};
  });
  const byId=new Map(rows.map(row=>[row.id,row]));
  const prefs=readPreferences();
  let archiveOpen=false, mobileArchiveOpen=false, filtered=false, current, last, offset=0, returning=null, raf=0, firstEvent=!body.dataset.view;
  nav.setAttribute('aria-label','Lessons and studies');
  header.tabIndex=-1;
  const filter=document.createElement('div');
  filter.id='studyFilter';
  filter.innerHTML='<div class="sf-query">'+icon('search')+'<input type="search" placeholder="Find a lesson" aria-label="Find a lesson" aria-controls="nav" autocomplete="off" spellcheck="false"><kbd>/</kbd></div>'+
    '<div class="sf-switch"><button type="button" aria-controls="nav" aria-pressed="true">All</button><button type="button" aria-controls="nav" aria-pressed="false">Saved</button><span role="status" aria-live="polite"></span></div>'+
    '<p hidden></p>';
  nav.before(filter);
  const archive=document.createElement('button');
  archive.type='button';archive.className='study-archive-toggle';
  archive.setAttribute('aria-controls','nav');
  filter.append(archive);
  const entry=document.createElement('div');entry.innerHTML="<section class=\"study-entry\" aria-label=\"Start learning\">\n  <h2>Begin with one lesson</h2>\n  <p>Read a short lesson, try its practice, and save your place in this browser.</p>\n  <div class=\"study-entry-links\"><a class=\"study-entry-primary\" href=\"#beginnerpath\">Begin the eight-step path</a><a href=\"#glossary\">Open the glossary</a></div><details class=\"study-paths\"><summary>Choose a starting topic</summary><ul><li><a href=\"#already-joined\">Faith and loving your neighbour</a> <span>Consider what it means to love someone whose faith uses different words.</span></li><li><a href=\"#little-hungry-people\">Family and learning across traditions</a> <span>Listen to Wally Brown on the responsibility adults have to teach children.</span></li><li><a href=\"#monad-first-light\">The Source and inward practice</a> <span>Read the supplied passage alongside the First Light artwork and inward practice.</span></li></ul></details>\n</section>";
  const start=entry.firstElementChild;start.hidden=true;header.after(start);
  const resume=document.createElement('a');resume.className='study-resume';resume.hidden=true;
  start.querySelector('.study-entry-links').append(resume);
  function updateResume(){
    const recent=byId.get(prefs.lastLesson);
    resume.hidden=!recent;
    if(recent){resume.href='#'+encodeURIComponent(recent.id);resume.textContent='Continue reading · '+recent.name;}
  }
  updateResume();
  const lessonContext=document.createElement('aside');lessonContext.className='study-lesson-context';
  lessonContext.hidden=true;start.after(lessonContext);
  const practiceURL='/assets/spiritual-dialogues.html';
  const quietURL='/assets/quiet-prayer.html';
  const quietReturn=document.createElement('section');
  quietReturn.className='study-lesson-context';
  quietReturn.setAttribute('aria-labelledby','study-gentle-return-heading');
  quietReturn.hidden=true;
  quietReturn.innerHTML='<h2 id="study-gentle-return-heading">A gentle return</h2><p>Give yourself a moment after this reading. You can pause, sit quietly, or choose one small act of care. If a difficult image stays with you, return your attention to the room around you or spend time with someone you trust.</p><a data-quiet-return>Open quiet prayer</a> · <a data-care-return>Choose one act of care</a> · <a href="#curriculum">Return to the curriculum</a>';
  content.after(quietReturn);
  const onePractice=document.createElement('section');
  onePractice.className='study-lesson-context';
  onePractice.innerHTML='<h2>One practice to take with you</h2><p></p>';
  onePractice.hidden=true;
  content.after(onePractice);
  const sourceLine=document.createElement('p');
  sourceLine.innerHTML='<strong></strong><span></span>';
  sourceLine.hidden=true;
  lessonContext.after(sourceLine);
  const quietEngines=document.createElement('details');
  quietEngines.className='study-toolbox';
  quietEngines.innerHTML='<summary>Optional engine and runtime panels</summary>';
  quietEngines.hidden=true;
  quietReturn.after(quietEngines);
  const intenseLessons=new Set(['authormace','painandendurance','painisgain','dyingwish','hearingsuffering',
    'harmreturns','angerforlove','demiurgeroot','whereheavenbegins','creationbearsthewound',
    'darkirony','nigredonight','smallincursion','kaabacurtain','samaelaccount','samael-the-blind-god',
    'matterantimatter','king-of-kings','children-at-the-door','khaybarzaynab','psychiatryrights']);

  const practiceLink=document.createElement('a');
  practiceLink.href=practiceURL;practiceLink.textContent='Practise difficult spiritual dialogues';
  start.querySelector('.study-entry-links').append(practiceLink);
  const primary=document.createElement('nav');
  primary.className='study-primary';primary.setAttribute('aria-label','Start reading');
  const desktop=!!window.NEURAL_TOKEN;
  const daily=document.createElement('a');
  daily.href=quietURL+'#daily';daily.textContent='Daily practice';
  start.querySelector('.study-entry-links').append(daily);
  for(const [label,href] of [['Quiet prayer',quietURL],['Start here','#beginnerpath'],['Curriculum','#curriculum'],['Glossary','#glossary'],['Dialogue practice',practiceURL]]){
    const link=document.createElement('a');link.href=href;link.textContent=label;primary.append(link);
  }
  const toolLink=document.createElement('a');toolLink.href='#study-workspaces';toolLink.textContent='Tools';primary.append(toolLink);
  main.querySelector('.study-static-nav')?.remove();
  header.before(primary);
  const practices={dyingwish:'grief','on-pain-and-endurance':'pain',painandendurance:'pain',
    'jesus-our-jewish-brother':'faith-difference','what-is-in-a-name':'naming',
    watervesselpractice:'experience',doubtdiscernment:'doubt',correctionreturns:'guilt',wisdomofthesimple:'disability'};
  const basis={
    frithprologue:[['Broadcaster catalogue','TCM · Watership Down, Related Videos','https://www.tcm.com/watchtcm/titles/95163','Choose The Great Frith Made The World. TCM identifies this opening clip as the film’s origin myth. The author’s guidance for young readers is the lesson’s interpretation.']],

  "lucyemergence": [
    [
      "Neuroscience reference",
      "MIT McGovern Institute · Do we only use 10 percent of our brain?",
      "https://mcgovern.mit.edu/2024/01/26/do-we-use-only-10-percent-of-our-brain/",
      "The 10-percent premise is fiction. The film can illustrate the author’s questions about emergence; brain activity does not follow the film’s percentages."
    ]
  ],
  "teslarodpractice": [
    [
      "Primary experimental record",
      "Michael Faraday · Experimental researches in electricity",
      "https://makingscience.royalsociety.org/items/pt_20_4/paper-experimental-researches-in-electricity-by-m-michael-faraday",
      "Faraday’s manuscript documents induction experiments. The lesson’s tabletop induction example and the author’s interpretation of the photographed object are distinct."
    ]
  ],
  "plaincupwater": [
    [
      "Agency science reference",
      "USGS · The Water Cycle",
      "https://www.usgs.gov/special-topics/water-science-school/science/water-cycle",
      "USGS explains how water moves through reservoirs and the atmosphere. The world-water diagram expresses the author’s contemplative interpretation."
    ]
  ],
  "watervesselpractice": [
    [
      "Agency science reference",
      "USGS · The Water Cycle",
      "https://www.usgs.gov/special-topics/water-science-school/science/water-cycle",
      "The water cycle describes physical movement. The vessel exercise describes the author’s practice of offering and receiving."
    ]
  ]
,


  "matterantimatter": [
    [
      "Author’s firsthand testimony",
      "The soul as an instrument of experience",
      null,
      "The author’s account of what he experienced through the soul is an original source for this lesson. Read it in the sections on experiential measurement and the phase of the soul, alongside his account of endurance and liberation."
    ],
    [
      "Primary research",
      "ALPHA Collaboration, antihydrogen and gravity",
      "https://www.nature.com/articles/s41586-023-06527-1",
      "The experiment measures antihydrogen in Earth’s gravity. The lesson’s language of the soul and spiritual liberation comes from the author’s testimony and interpretation."
    ]
  ],
  "painandendurance": [
    [
      "Author’s firsthand testimony",
      "A Note from the Author · On Pain and Endurance",
      null,
      "The author’s own account grounds this note about pain, faith and endurance. His theological conclusions are stated in his own words below."
    ]
  ],
  "friendteacher": [
    [
      "Author statement",
      "The author’s purpose",
      null,
      "This statement is the direct source for how the author describes his role as a fellow learner and the purpose he gives this collection."
    ]
  ],
  "faithbyitsfruits": [
    [
      "Primary text",
      "Matthew 7:15–20",
      "https://bible.usccb.org/bible/matthew/7",
      "The passage supplies the image of recognising a tree by its fruit. The lesson turns that image into a practice of observing how conduct affects others."
    ]
  ],
  "celestialladder": [
    [
      "Primary text",
      "Genesis 28:10–22",
      "https://bible.usccb.org/bible/genesis/28",
      "Jacob’s dream supplies the image of a ladder between earth and heaven. The lesson’s stages are the author’s spiritual application."
    ]
  ],
  "jesus-our-jewish-brother": [
    [
      "Primary text",
      "Matthew 6:5–15",
      "https://bible.usccb.org/bible/matthew/6",
      "The passage gives the Lord’s Prayer. The author’s explanation of repeated prayer as a path of divine alignment belongs to this lesson."
    ]
  ],
  "king-of-kings": [
    [
      "Primary text",
      "Luke 23:26–49",
      "https://bible.usccb.org/bible/luke/23",
      "This Gospel account describes the crucifixion. The film and the author’s prayer are separate responses to it."
    ]
  ],
  "notebookcentre": [
    [
      "Original artifact",
      "The author’s notebook page",
      null,
      "Read the original markings before comparing them with the labelled redraw and the author’s explanation."
    ]
  ],
  "peacehealsnotebook": [
    [
      "Original artifact",
      "The author’s notebook page",
      null,
      "The supplied photograph records the page. The protective-fear diagram and application interpret what is there."
    ]
  ],
  "humanfieldguidance": [
    [
      "Original artifact",
      "The author’s Human Field Science notebook",
      null,
      "The photograph records the markings and geometry. The redraw and animation develop the author’s reading of them."
    ]
  ],
  "doubtdiscernment": [
    [
      "Original artifact",
      "The author’s handwritten diagram",
      null,
      "Compare the photograph with the redraw to distinguish the page itself from the later explanation of discernment."
    ]
  ],
  "watervesselpractice": [
    [
      "Original artifact",
      "Photograph of the author’s vessel",
      null,
      "The photograph documents the vessel used in the study. The diagram and practice express the author’s contemplative interpretation."
    ]
  ]
,

    'already-joined':[['Primary text','1 John 4:20–21','https://bible.usccb.org/bible/1john/4','The passage connects love of God with love of one’s brother or sister. The heart-prayer is the author’s application.']],
    'one-of-us':[['Primary text','Matthew 25:35–40','https://bible.usccb.org/bible/matthew/25','The passage connects acts of care with service to Christ. The song is a separate creative source.']],
    'understanding-jesus-round-here':[['Primary text','Mark 10:46–52','https://bible.usccb.org/bible/mark/10','Bartimaeus asks for sight. The link to the song is the lesson’s interpretation.']],
    'what-is-in-a-name':[['Primary text','John 14:1–7','https://bible.usccb.org/bible/john/14','The passage supplies the Christian language of way, truth and life. The comparison across traditions is the author’s reading.']],
    smallincursion:[['Primary text','Matthew 18:1–5','https://bible.usccb.org/bible/matthew/18','Jesus places a child before the disciples. The stages and imagery of inward change belong to the author’s visualization.']],
    mustardseed:[['Primary text','Matthew 13:31–32','https://bible.usccb.org/bible/matthew/13','The kingdom is compared to a mustard seed. The lesson applies that image to inward growth.']],
    'gnostic-texts':[['Primary text in translation','Apocryphon of John · Zinner translation','https://othergospels.com/john/','Read the opening account of the Monad alongside the lesson’s interpretation.'],['Manuscript guide','Gospel of Mary, e-Clavis','https://www.nasscal.com/e-clavis-christian-apocrypha/gospel-of-mary/','Use the guide to identify surviving witnesses and missing pages. The featured recording’s title advertises missing chapters; use the manuscript guide to distinguish surviving text from added or reconstructed material.']],
    'monad-first-light':[['Primary text in translation','Apocryphon of John · Zinner translation','https://othergospels.com/john/','Compare the source’s opening account of the Monad with the hall image and practice, which are the author’s extrapolation.']],
    'little-hungry-people':[['Practitioner testimony','Wally Brown’s recorded teaching','https://www.youtube.com/watch?v=SweigeCWUD0','This recording supports the account attributed to Brown. The author’s closing reflection uses the curriculum’s own spiritual language.']]
  };
  const contexts={

  "matterantimatter": [
    "Author’s soul experience · firsthand testimony",
    "The author’s lived soul experience is a source in its own right for this teaching. His account describes what he experienced, what he calls experiential measurement, and how he understands it. The physics section draws on experimental evidence."
  ],
  "friendteacher": [
    "Author statement",
    "The author speaks in his own voice about the purpose of the curriculum and how he asks readers to approach it."
  ],
  "celestialladder": [
    "Scriptural image and inward practice",
    "The lesson develops the author’s reading of Jacob’s ladder."
  ],
  "king-of-kings": [
    "Gospel account, film and prayer",
    "The lesson brings a scriptural account, a film portrayal and the author’s prayer into conversation."
  ],
  "faithbyitsfruits": [
    "Scriptural interpretation and practical discernment",
    "Reflect on the words of the passage and look for their application in how you treat someone."
  ],
  "notebookcentre": [
    "Original notebook and interpretation",
    "The photograph and redraw make the source and its interpretation available side by side."
  ]
,

  psychiatryrights:['Rights, reported experience, and care','The Flower Monkey diagram is an ethical illustration. The lesson links to clinical guidance, rights-based guidance and survivor testimony. Those sources have different purposes. Personal diagnosis or treatment decisions need individual clinical advice.'],
  kaabacurtain:['Author’s allegory and critical reflection','The images and narrative depict the author’s interpretation. Separate the symbolic scene, any historical claims, and the beliefs or conduct of individual Muslims.'],
  'on-pain-and-endurance':['Author’s testimony and theology','The note expresses the author’s conviction about pain and endurance. You may pause or stop any practice.'],
  painandendurance:['Author’s testimony and theology','The note expresses the author’s conviction about pain and endurance. You may pause or stop any practice.'],
  'jesus-our-jewish-brother':['Christian interpretation and historical context','The lesson reads Jesus through the author’s Christian framework. Claims about specific figures and texts require their own evidence and do not assign guilt to a community.'],
  dyingwish:['Contemplative reading on loss','The lesson offers a spiritual reading of grief. Learners can make space for remembrance in their own way.'],
  correctionreturns:['Practice in accountability','Distinguish repair from self-punishment. Any contact or public account should respect the affected person’s boundaries.'],
  wisdomofthesimple:['Comedy study and reflection on listening','The sketch supplies the comedy example. The practice centres the disabled child’s own preferences, privacy and ways of communicating.'],
  "peacehealsnotebook":["Notebook study","The notebook and diagram support the author’s reflection on fear, protection and healing."],
  "plaincupwater":["Contemplative practice and interpretation","The plain cup is a practical focus for reflection. The water sub-study presents the author’s symbolic interpretation."],
  "doubtdiscernment":["Notebook study and inward practice","The original notebook page and redraw accompany the author’s reading of discernment and oneness."],

  "crescentcrossatlas":["Author’s allegory","The crescent, cross and Atlas figure illustrate the author’s reflection on mercy and accountability."],
  "cavepurification":["Guided visualization","The cave and glowing cross accompany a contemplative exercise. The artwork depicts the author’s symbolic setting."],
  "watervesselpractice":["Artifact study and spiritual practice","The vessel photograph documents the object. The non-local diagram illustrates the author’s contemplative interpretation."],
  "inner-is-outer-flying":["Guided visualization","Shaun’s clip accompanies a seated exercise in imagining flight and returning attention to a familiar place."],

  "samael-the-blind-god":["Author’s allegory and practice","The reading of Gloom Mind and matter–antimatter belongs to the author’s spiritual framework."],
  "teslarodpractice":["Photo study and demonstration","The supplied artifact is the subject of the photo and diagrams. The induction example and the author’s spiritual interpretation are presented separately."],
  "humanfieldguidance":["Notebook study and author’s interpretation","The notebook photo is the source. The redraw and chakra visualizations develop the author’s interpretation."],
  "peak-pastoral-humour":["Comedy viewing and Christian reflection","The Father Ted clip accompanies the author’s exercise on humility and derision."],

  "gnostic-texts":["Comparative study","Each section links to a modern translation or manuscript guide. The practice prompts are the author’s application."],
  "what-is-in-a-name":["Documentary and author’s reflection","Ani Rigsang’s account is presented in the featured film. The connection to John and Christian practice is the author’s reading."],
  "already-joined":["Christian reflection","This lesson draws on 1 John 4:20–21 and applies it to encounters across traditions."],
  "understanding-jesus-round-here":["Listening study and Christian reflection","The song is linked for listening. The connection to Bartimaeus in Mark 10:46–52 is the author’s reading."],
  "one-of-us":["Listening study and Christian reflection","The source recording and credits are linked. The relationship to Matthew 25:35–40 is the author’s reading."],
  "paradiselove": [
    "Author’s theological reflection",
    "This lesson gives the author’s reading of accounts of paradise. Historical and doctrinal claims should be read alongside the cited sources."
  ],
  "problemsislam": [
    "Author’s theological critique",
    "Read this as the author’s argument about doctrine, conscience and mercy. The critique concerns claims and interpretations."
  ],
  "monad-first-light": [
    "Supplied passage and author’s reflection",
    "The quoted passage is reproduced as supplied. The artwork and inward practice express the lesson’s interpretation."
  ],
  "truth-in-other-names": [
    "Comparative study",
    "The linked speakers and institutions explain the traditions. The reflection prompts connect those accounts to this curriculum."
  ],
  "little-hungry-people": [
    "Practitioner teaching and reflection",
    "Wally Brown’s video and the Navajo Nation references provide the Diné context. The closing reflection uses the author’s spiritual language."
  ]
};
  const search=filter.querySelector('input'),[all,saved]=filter.querySelectorAll('button'), count=filter.querySelector('span'),empty=filter.querySelector('p');
  const bar=document.createElement('div');bar.id='studyTools';bar.setAttribute('role','group');bar.setAttribute('aria-label','Reading tools');
  bar.innerHTML='<button data-tool="list" aria-label="Find a lesson" title="Find a lesson (/)">'+icon('list')+'</button>'+
    '<button data-tool="back">'+icon('back')+'<span></span></button>'+
    '<span class="study-title"></span>'+
    '<button data-tool="save" aria-pressed="false">'+icon('save')+'<span>Save</span></button>'+
    '<button data-tool="large" aria-pressed="false" aria-label="Larger lesson text" title="Larger lesson text">Aa</button>'+
    '<button data-tool="read" aria-pressed="false" aria-label="Focus reading" title="Focus reading">'+icon('read')+'<span>Focus</span></button>'+
    '<button data-tool="top" title="Back to top" aria-label="Back to top">'+icon('top')+'</button><div class="study-meter" aria-hidden="true"></div>';
  const tool=name=>bar.querySelector('[data-tool="'+name+'"]'), label=bar.querySelector('.study-title');
  const share=document.createElement('details');share.className='study-lesson-address';share.hidden=true;
  const shareToggle=document.createElement('summary');shareToggle.textContent='Lesson link';
  const shareLabel=document.createElement('label');shareLabel.append('Address for this edition ');
  const shareField=document.createElement('input');shareField.readOnly=true;shareField.type='url';
  const shareButton=document.createElement('button');shareButton.type='button';shareButton.textContent='Copy lesson link';
  const shareStatus=document.createElement('span');shareStatus.setAttribute('role','status');
  shareLabel.append(shareField);share.append(shareToggle,shareLabel,shareButton,shareStatus);header.after(share);
  shareButton.onclick=async()=>{
    try{await navigator.clipboard.writeText(shareField.value);shareStatus.textContent='Link copied.';}
    catch{shareField.focus();shareField.select();shareStatus.textContent='Use your browser’s Copy command to copy the selected address.';}
  };
  const marker=document.createElement('div');marker.className='study-start';header.before(marker,bar);
  const skip=document.createElement('button');skip.type='button';skip.className='study-skip';skip.textContent='Skip to the current section';
  body.prepend(skip);skip.onclick=()=>goToReading(true);
  body.classList.add('study-ready');
  const toolRequirements={
    fluxgrid:['Browser encoding and pipeline','Encode text into UTF-8 and inspect its bits in the browser. The pipeline action uses the runtime available to this edition. If the runtime reports a failure, the encoding controls remain available.'],
    localbridge:['Desktop service','This workspace uses the local inference service. A live result needs a running local service and a configured model.'],
    geminimonitor:['Optional provider bridge','This workspace displays bridge information. A configured and connected provider is required for live provider activity.'],
    workvisual:['Visualization and activity','The visual surface can display connected runtime activity. An idle or disconnected runtime may leave it without live events.'],
    native:['Desktop computation','The native runtime uses registered local operations. Read the result and verification report for the capabilities used on this request.'],
    neuralhub:['Browser computation and optional sharing','The website encodes visitor input. Its session option sends input to the site host, and the separately paired desktop can publish activity counters. The Deep Engine Lab has a separate local calculation bridge.']
  };
  const engine=document.querySelector('#engineNavigation,#websiteEngineNavigation');
  const enginePanel=engine?.closest('.website-engine-navigation,.engine-navigation,.header-engine-menu')||engine?.parentElement;
  let toolNote=null;
  if(enginePanel && main.contains(enginePanel)){
    const toolbox=document.createElement('details');toolbox.className='study-toolbox';toolbox.id='study-workspaces';
    toolbox.innerHTML='<summary>Tools, diagrams and downloads</summary><div class="study-tools-info"><p><strong>Visual illustrations</strong> depict ideas. Simulations compute values inside a stated model.</p><p><strong>Browser tools</strong> run locally in the <a data-lab>Deep Engine Lab</a>. Its optional desktop bridge runs supported Python and Java requests through the app after approval.</p><p><strong>Desktop workspaces</strong> can use local services or configured models. Their controls and result status indicate what is available. The public catalogue offers a common signal tool and optional activity view for many desktop section names.</p></div>';
    const lab=toolbox.querySelector('[data-lab]');lab.href=desktop?'https://buzdyganofgod.freehosting.dev/engine-lab.html':'/engine-lab.html';
    if(desktop){const studio=document.createElement('a');studio.href='#home';studio.textContent='Open the desktop studio dashboard';toolbox.querySelector('.study-tools-info').append(studio);}
    primary.after(toolbox);toolbox.append(enginePanel);
    const downloads=main.querySelector('.website-downloads');if(downloads)toolbox.append(downloads);
    const labShortcut=main.querySelector(':scope > p > a[href*="engine-lab.html"]');if(labShortcut)labShortcut.parentElement.remove();
    const readingArchive=document.createElement('details');
    readingArchive.innerHTML='<summary>Comparative and critical inquiry</summary><p>Read the author’s arguments alongside the sources and the perspectives of the people discussed. These pages remain in the curriculum.</p><ul><li><a href="#problemsislam">Conscience, suffering and mercy</a></li><li><a href="#paradiselove">Accounts of paradise</a></li><li><a href="#kaabacurtain">The Curtain at the Kaaba</a></li><li><a href="#jesus-our-jewish-brother">Jesus, Our Jewish Brother</a></li></ul>';
    toolbox.after(readingArchive);readingArchive.className='study-critical-index';
    toolLink.addEventListener('click',event=>{event.preventDefault();toolbox.open=true;toolbox.querySelector('summary').focus();toolbox.scrollIntoView({block:'nearest'});});
    const example=document.createElement('div');example.className='study-signal-example';
    const openExample=document.createElement('button');openExample.type='button';openExample.textContent='Open browser calculation';
    example.append(openExample);toolbox.append(example);
    toolNote=document.createElement('p');toolNote.className='study-tool-requirements';
    toolNote.hidden=true;toolbox.insertBefore(toolNote,example);
    openExample.onclick=async()=>{
      openExample.disabled=true;
      try{
        const module=await import('./signal-example.js');
        module.mountSignalExample(example);
        example.querySelector('input').focus();
      }catch{
        openExample.disabled=false;
        openExample.textContent='Calculation unavailable. Retry';
      }
    };
  }
  // Put the two interfaces' optional resources together without recreating a player, canvas or form.
  const extras=document.createElement('details');extras.id='studyExtras';
  extras.innerHTML='<summary>Optional prayer, atlas and research</summary>';
  const stage=document.getElementById('sectionStage');
  if(stage){
    stage.before(extras);
    for(const n of [document.getElementById('prayerOrientation'),stage,main.querySelector(':scope > .research-mesh')])if(n)extras.append(n);
    let atlasLoading=false;
    extras.addEventListener('toggle',async()=>{
      if(!extras.open||stage.querySelector('canvas')||atlasLoading)return;
      atlasLoading=true;
      try{await import('/visual_atlas.js?v=audit-1');}
      catch{stage.textContent='The visual atlas could not load. Close and reopen this panel to retry.';}
      finally{atlasLoading=false;}
    });
  }
  const linksPanel=document.createElement('details');
  linksPanel.className='study-lesson-links';linksPanel.hidden=true;
  const linksSummary=document.createElement('summary');linksSummary.textContent='External links in this lesson';
  const linksList=document.createElement('ul');linksPanel.append(linksSummary,linksList);
  content.before(linksPanel);

  const references=document.createElement('details');
  references.className='study-references';
  references.hidden=true;
  content.before(references);

  function updateReferences(){
    references.hidden=true;
    if(!byId.has(current)||['curriculum','originals','academy','home'].includes(current))return;
    const links=new Map();
    function add(url,label,kind){
      if(!url||!/^https?:$/.test(url.protocol)||links.has(url.href))return;
      links.set(url.href,{url,label,kind});
    }
    const parse=value=>{try{return value?new URL(value,location.href):null;}catch{return null;}};
    const mediaHosts=new Set(['youtube.com','youtube-nocookie.com','youtu.be','soundcloud.com','spotify.com','open.spotify.com','tcm.com']);
    const mediaGroup='Open media at the source';
    for(const anchor of content.querySelectorAll('a[href]')){
      const url=parse(anchor.getAttribute('href'));
      if(!url||url.origin===location.origin)continue;
      const host=url.hostname.replace(/^www\./,'');
      const media=mediaHosts.has(host)||host.endsWith('.bandcamp.com')||/\.(mp4|webm|mp3|m4a)$/i.test(url.pathname);
      add(url,anchor.textContent.trim()||url.hostname,media?mediaGroup:'Links from this lesson');
    }
    for(const frame of content.querySelectorAll('iframe')){
      const url=parse(frame.getAttribute('src')||frame.getAttribute('data-src'));
      if(!url)continue;
      if(!frame.title)frame.title='Lesson media';
      const video=url.pathname.match(/^\/embed\/([\w-]{11})(?:\/|$)/);
      if(video&&/^(www\.)?youtube(?:-nocookie)?\.com$/.test(url.hostname)){
        const watch=new URL('https://www.youtube.com/watch');
        watch.searchParams.set('v',video[1]);
        const start=url.searchParams.get('start');
        if(start)watch.searchParams.set('t',start+'s');
        add(watch,frame.title,mediaGroup);
      }else if(url.origin===location.origin){
        add(url,frame.title,mediaGroup);
      }
    }
    for(const player of content.querySelectorAll('audio,video')){
      const source=player.getAttribute('src')||player.querySelector('source[src]')?.getAttribute('src');
      const url=parse(source);
      const label=player.getAttribute('aria-label')||player.getAttribute('title')||(player.tagName==='VIDEO'?'Open lesson video':'Open lesson audio');
      if(url?.origin===location.origin)add(url,label,mediaGroup);
    }
    if(!links.size)return;
    const summary=document.createElement('summary');
    summary.textContent='Sources and media links ('+links.size+')';
    const opening=references.open;
    references.replaceChildren(summary);
    references.open=opening;
    for(const kind of new Set([...links.values()].map(item=>item.kind))){
      const heading=document.createElement('strong');
      heading.textContent=kind;
      if(kind===mediaGroup){
        const hint=document.createElement('p');
        hint.textContent='If a player is unavailable here, open the source in a new tab. Any supplied starting time stays in the link.';
        references.append(heading,hint);
      }
      const list=document.createElement('ul');
      for(const {url,label,kind:group} of links.values()){
        if(group!==kind)continue;
        const item=document.createElement('li');
        const anchor=document.createElement('a');
        anchor.href=url.href;
        if(group===mediaGroup){
          anchor.target='_blank';
          anchor.rel='noopener noreferrer';
        }
        anchor.textContent=label+' · '+url.hostname;
        item.append(anchor);
        list.append(item);
      }
      if(kind!==mediaGroup)references.append(heading);
      references.append(list);
    }
    references.hidden=false;
  }
  const outline=document.createElement('details');
  outline.className='study-lesson-outline';outline.hidden=true;
  const outlineLabel=document.createElement('summary');outlineLabel.textContent='On this lesson page';
  const outlineNav=document.createElement('nav');outlineNav.setAttribute('aria-label','Lesson outline');
  const outlineList=document.createElement('ol');outlineNav.append(outlineList);outline.append(outlineLabel,outlineNav);
  linksPanel.before(outline);
  function updateLessonOutline(){
    const headings=current!=='curriculum'&&byId.has(current)?
      [...content.querySelectorAll('h2,h3')].filter(heading=>heading.textContent.trim()&&!heading.closest('[hidden],.lesson-companion')):[];
    const items=headings.map(heading=>{
      const item=document.createElement('li'),button=document.createElement('button');
      button.type='button';button.textContent=heading.textContent.trim();
      if(heading.tagName==='H3')item.className='study-outline-subsection';
      button.onclick=()=>{
        if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1;
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start'});
      };
      item.append(button);return item;
    });
    outlineList.replaceChildren(...items);outline.hidden=items.length<2;
  }
  function updateLessonLinks(){
    const seen=new Set(), entries=[];
    if(current!=='curriculum'&&byId.has(current)){
      for(const link of content.querySelectorAll('a[href]')){
        const href=link.getAttribute('href'),label=link.textContent.trim();
        if(!href||!/^https?:\/\//i.test(href)||!label||seen.has(href))continue;
        seen.add(href);
        const item=document.createElement('li'),copy=document.createElement('a');
        copy.href=href;copy.textContent=label;copy.target='_blank';copy.rel='noopener noreferrer';
        item.append(copy);entries.push(item);
      }
    }
    linksList.replaceChildren(...entries);
    linksPanel.hidden=entries.length===0;
  }
  new MutationObserver(records=>{
    if(!byId.has(current)||current==='curriculum')return;
    if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>
      node.nodeType===1&&(node.matches('a[href],h2,h3')||node.querySelector('a[href],h2,h3'))
    ))){updateLessonLinks();updateLessonOutline();}
  }).observe(content,{childList:true,subtree:true});
  function persist(){
    try{localStorage.setItem(key,JSON.stringify({...prefs,saved:[...prefs.saved]}));}
    catch{count.textContent='Session only';}
  }
  function filterRows(){
    const terms=normalize(search.value).split(' ').filter(Boolean);
    const open=small.matches?mobileArchiveOpen:archiveOpen;
    const expanded=open||filtered||terms.length>0;
    archive.setAttribute('aria-expanded',String(expanded));
    archive.textContent=open?(small.matches?'Close lesson list':'Show navigation essentials'):'Browse all lessons';
    let visible=0;
    for(const row of rows){
      const marked=prefs.saved.has(row.id);
      row.button.hidden=(filtered&&!marked)||!terms.every(t=>row.text.includes(t))||
        (!expanded&&!['curriculum','beginnerpath','glossary',current].includes(row.id));
      row.button.classList.toggle('study-marked',marked);
      if(!row.button.hidden)visible++;
    }
    for(const group of nav.querySelectorAll(':scope > label')){
      let button=group.nextElementSibling;
      while(button?.tagName==='BUTTON'&&button.hidden)button=button.nextElementSibling;
      group.hidden=button?.tagName!=='BUTTON';
    }
    all.setAttribute('aria-pressed',String(!filtered));saved.setAttribute('aria-pressed',String(filtered));
    empty.hidden=!!visible;
    empty.textContent=visible?'':filtered&&!terms.length?'Select Save in a lesson to keep it here.':'No match. Try a shorter title or clear the search.';
    count.textContent=expanded?visible+(visible===1?' entry':' entries'):'';
    aside.classList.toggle('study-filtering',expanded);
    filter.classList.toggle('study-curriculum-search',current==='curriculum'&&!filtered);
  }
  function chooseOnlySaved(value){filtered=value;search.value='';filterRows();nav.scrollTop=0;}
  archive.onclick=()=>{
    if(small.matches)mobileArchiveOpen=!mobileArchiveOpen;
    else archiveOpen=!archiveOpen;
    chooseOnlySaved(false);
  };
  all.onclick=()=>{
    if(small.matches)mobileArchiveOpen=true;
    chooseOnlySaved(false);
  };
  saved.onclick=()=>chooseOnlySaved(true);
  small.addEventListener('change',filterRows);
  search.oninput=()=>{filterRows();nav.scrollTop=0;};
  const first=()=>rows.find(r=>!r.button.hidden)?.button;
  search.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();chooseOnlySaved(false);}
    if(e.key==='Enter'){e.preventDefault();first()?.click();}
    if(e.key==='ArrowDown'){e.preventDefault();first()?.focus();}
  };
  nav.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    const options=rows.filter(r=>!r.button.hidden).map(r=>r.button),i=options.indexOf(e.target);
    if(i<0)return;
    e.preventDefault();
    if(e.key==='ArrowUp'&&!i){search.focus();return;}
    options[e.key==='Home'?0:e.key==='End'?options.length-1:i+(e.key==='ArrowUp'?-1:1)]?.focus();
  });
  function showFind(){
    const curriculumSearch=current==='curriculum'&&content.querySelector('.gc-search');
    if(curriculumSearch){curriculumSearch.focus();curriculumSearch.select();return;}
    if(small.matches)window.scrollTo(0,0);
    search.focus({preventScroll:true});search.select();
  }
  document.addEventListener('keydown',e=>{
    const target=e.composedPath()[0];
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||target.isContentEditable||target.closest?.('input,select,textarea,[role=textbox],canvas,video'))return;
    if(e.key==='/'){e.preventDefault();showFind();}
  });
  tool('list').onclick=showFind;
  tool('top').onclick=()=>window.scrollTo(0,0);
  function goToReading(focus=false){
    if(focus)header.focus({preventScroll:true});
    window.scrollTo(0,Math.max(0,marker.getBoundingClientRect().top+window.scrollY-3));
  }
  function updateControls(){
    const lesson=byId.get(current),marked=prefs.saved.has(current);
    for(const name of ['save','read','large'])tool(name).hidden=!lesson;
    tool('save').setAttribute('aria-pressed',String(marked));
    tool('save').querySelector('span').textContent=marked?'Saved':'Save';
    tool('save').title=marked?'Remove this bookmark':'Save this lesson on this device';
    tool('save').setAttribute('aria-label',tool('save').title);
    tool('read').setAttribute('aria-pressed',String(prefs.focus));
    tool('large').setAttribute('aria-pressed',String(prefs.large));
    body.classList.toggle('study-focus',!!lesson&&prefs.focus);
    body.classList.toggle('study-large',!!lesson&&prefs.large);
    body.classList.toggle('study-lesson',!!lesson);
    tool('back').hidden=!!lesson||!last;
    if(last){const name=byId.get(last).name;tool('back').querySelector('span').textContent='Return to '+name;tool('back').title='Return to '+name;}
  }
  tool('save').onclick=()=>{
    if(prefs.saved.has(current))prefs.saved.delete(current);else prefs.saved.add(current);
    filterRows();updateControls();persist();
  };
  tool('large').onclick=()=>{
    const anchor=document.elementFromPoint(innerWidth*.6,innerHeight*.4);
    const top=anchor?.getBoundingClientRect().top;
    prefs.large=!prefs.large;updateControls();persist();
    if(anchor&&content.contains(anchor))window.scrollBy(0,anchor.getBoundingClientRect().top-top);
    progress();
  };
  tool('read').onclick=()=>{
    const top=content.getBoundingClientRect().top;
    prefs.focus=!prefs.focus;updateControls();persist();
    if(top<bar.clientHeight)window.scrollBy(0,content.getBoundingClientRect().top-top);
    else goToReading();
  };
  tool('back').onclick=()=>{if(last){returning=last;byId.get(last).button.click();}};
  function progress(){
    if(raf)return;
    raf=requestAnimationFrame(()=>{
      raf=0;
      const r=content.getBoundingClientRect(),h=r.height-innerHeight+bar.clientHeight;
      const fraction=r.top>innerHeight?0:h<=0?1:Math.min(1,Math.max(0,(bar.clientHeight-r.top)/h));
      bar.style.setProperty('--read',String(fraction));
      if(byId.has(current)&&!returning&&content.getAttribute('aria-busy')!=='true'&&r.top<=bar.clientHeight+36)offset=Math.max(0,bar.clientHeight-r.top);
    });
  }
  window.addEventListener('scroll',progress,{passive:true});
  window.addEventListener('storage',event=>{
    if(event.key===key&&event.storageArea===localStorage){
      const updated=readPreferences();
      prefs.lastLesson=updated.lastLesson;
      prefs.saved=updated.saved;
      updateResume();filterRows();updateControls();
    }
  });
  new ResizeObserver(progress).observe(content);
  function change(id,initial=false){
    const previous=current;
    if(byId.has(previous))last=previous;
    if(returning!==id)returning=null;
    current=id;
    linksPanel.open=false;linksPanel.hidden=true;outline.open=false;outline.hidden=true;
    start.hidden=id!=='curriculum';
    const context=Object.hasOwn(contexts,id)?contexts[id]:null;
    const exercise=Object.hasOwn(practices,id)?practices[id]:null;
    const entry=Object.hasOwn(lessonScope,id)?lessonScope[id]:null;
    const citations=[...(basis[id]||[])];
    if(entry&&!citations.some(source=>source[0]===entry.type && source[2]===entry.url)){
      citations.push([entry.type,entry.title||entry.scope,entry.url,entry.text]);
    }
    lessonContext.hidden=!context&&!exercise&&!citations.length;
    if(context){
      const kind=document.createElement('strong');kind.textContent=context[0];
      lessonContext.replaceChildren(kind,document.createTextNode(' '+context[1]));
    }else if(entry){const label=document.createElement('strong');label.textContent=entry.scope;lessonContext.replaceChildren(label);}
    else lessonContext.replaceChildren();
    if(citations.length){
      const notes=document.createElement('details');
      const prompt=document.createElement('summary');prompt.textContent='Sources for specific claims';
      const list=document.createElement('ul');
      for(const [type,title,url,scope] of citations){
        const item=document.createElement('li'),tag=document.createElement('strong'),source=document.createElement(url?'a':'span');
        tag.textContent=type+' · ';if(url)source.href=url;source.textContent=title;
        item.append(tag,source,document.createTextNode(' — '+scope));list.append(item);
      }
      notes.append(prompt,list);lessonContext.append(notes);
    }
    if(exercise){
      const link=document.createElement('a');
      link.href=practiceURL+'?case='+encodeURIComponent(exercise);
      link.textContent='Practise a related dialogue';
      lessonContext.append(document.createTextNode(' '),link);
    }
    filter.classList.toggle('study-curriculum-search',id==='curriculum'&&!filtered);
    const row=byId.get(id);
    refreshTeachingSupport(id,row?.name || document.getElementById('title')?.textContent || 'this lesson',onePractice,sourceLine);
    const enginePanels=['deepControlBus','runtimeInstruments','studio-engine-mirror']
      .map(key=>document.getElementById(key)).filter(Boolean);
    const reading=Boolean(row && !['home','curriculum'].includes(id));
    if (reading) {
      for (const panel of enginePanels) {
        if (panel.parentElement !== quietEngines) {
          const marker=document.createComment('Original engine panel location');
          panel.before(marker);
          panel.readingLocation=marker;
          quietEngines.append(panel);
        }
      }
    } else {
      for(const panel of enginePanels) {
        if(panel.readingLocation?.isConnected) panel.readingLocation.replaceWith(panel);
      }
    }
    quietEngines.hidden=!reading || !enginePanels.length;
    quietEngines.open=false;
    share.open=false;shareStatus.textContent='';
    share.hidden=!row||id==='curriculum';
    if(row){const address=new URL(desktop?'/':'/index.html',location.href);address.hash=encodeURIComponent(id);shareField.value=address.href;}
    if(row&&!['curriculum','beginnerpath','glossary','originals','academy'].includes(id)&&prefs.lastLesson!==id){
      prefs.lastLesson=id;updateResume();persist();
    }
    if(toolNote){
      const selectedEngine=engine&&[...engine.options].some(option=>option.value===id);
      const requirement=Object.hasOwn(toolRequirements,id)?toolRequirements[id]:selectedEngine?[desktop?'Desktop workspace':id.startsWith('engine-')?'Public activity and browser encoding':'Public guide',desktop?'Look for the active runtime and computed result in this section. A live model requires its own configuration.':id.startsWith('engine-')?'This public view runs the shared browser text encoder and signal display. Its section name points to the corresponding desktop workspace.':'This public view contains guidance or controls. The section identifies any connection or runtime it needs.']:null;
      toolNote.hidden=!requirement;
      toolNote.textContent=requirement?requirement.join(' · '):'';
      if(requirement)toolNote.closest('details').open=true;
    }
    main.classList.toggle('study-reading-lesson',Boolean(row&&id!=='curriculum'&&id!=='home'));
    if(row&&row.button.hidden)chooseOnlySaved(false);
    filterRows();
    if(row&&previous!==id&&!returning)offset=0;
    if(small.matches&&row)chooseOnlySaved(false);
    for(const item of rows){
      if(item===row)item.button.setAttribute('aria-current','page');
      else item.button.removeAttribute('aria-current');
    }
    if(row&&!small.matches){
      const b=row.button, pos=b.getBoundingClientRect(), area=nav.getBoundingClientRect();
      if(pos.top<area.top||pos.bottom>area.bottom)nav.scrollTop+=pos.top-area.top-(area.height-pos.height)/2;
    }
    if(engine&&!Array.from(engine.options).some(o=>o.value===id))engine.selectedIndex=0;
    updateControls();
    updateLessonLinks();
    updateLessonOutline();
    references.open=false;
    quietReturn.hidden=!intenseLessons.has(id);
    if(!quietReturn.hidden){
      const returnFrom=quietURL+'?lesson='+encodeURIComponent(id);
      quietReturn.querySelector('[data-quiet-return]').href=returnFrom;
      quietReturn.querySelector('[data-care-return]').href=returnFrom+'#daily';
    }
    updateReferences();
    label.textContent=row?.name||engine?.selectedOptions[0]?.textContent||'Workspace';
    if(!row&&engine&&Array.from(engine.options).some(o=>o.value===id))label.textContent=Array.from(engine.options).find(o=>o.value===id).textContent;
    if((!initial&&!firstEvent) || prefs.focus)goToReading(document.activeElement===search||nav.contains(document.activeElement)&&small.matches);
    progress();
  }
  document.addEventListener('neural-view-change',e=>{change(e.detail.view);firstEvent=false;});
  if(desktop) new MutationObserver(records=>{
    for(const record of records) for(const removed of record.removedNodes) {
      if(removed.nodeType===1) releaseDesktopVideoFiles(removed);
    }
    if(content.getAttribute('aria-busy')==='false') offerDesktopVideoFiles(content);
  }).observe(content,{childList:true,subtree:false,attributes:true,attributeFilter:['aria-busy']});
  new MutationObserver(()=>{
    if(content.getAttribute('aria-busy')!=='false')return;
    updateReferences();
    if(returning&&returning===current){
      const savedOffset=offset;returning=null;
      if(savedOffset)window.scrollBy(0,content.getBoundingClientRect().top+savedOffset-bar.clientHeight);
      else goToReading();
    }
    progress();
  }).observe(content,{attributes:true,attributeFilter:['aria-busy']});
  filterRows();change(body.dataset.view||location.hash.slice(1)||'curriculum',true);
}
