import "dotenv/config";
import { db } from "./db.server";
import { questions, answers, questionSets, questionSetMembers, topics, questionTopics, } from "./schema";
import { randomUUID } from "crypto";


// Skapa Topics (ämnen)
const topicData = [
    "brak", "procent", "algebra", "statistik", "ekvationer", "talteori",
    "delbarhet", "geometri", "diagram", "grafer", "tabeller", "enheter",
    "potenser", "ordkunskap", "läsförståelse", "english"
  ];
  
  
  const questionSetData = [
    "XYZ", "KVA", "NOG", "DTK", "ORD", "LÄS", "MEK", "ELF"
  ];
  

  const questionData = [
    // ===== XYZ =====
    {
      content: "Vilket tal är störst: 0.6 eller 2/3?",
      explanation: "2/3 ≈ 0.666 vilket är större än 0.6.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "XYZ",
      answers: [
        { content: "0.6", is_correct: false },
        { content: "2/3", is_correct: true },
        { content: "De är lika", is_correct: false },
        { content: "Kan inte avgöras", is_correct: false },
      ],
      topic: "brak"
    },
    {
      content: "Vad är 15 % av 80?",
      explanation: "15 % = 0.15 → 0.15 × 80 = 12.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "XYZ",
      answers: [
        { content: "10", is_correct: false },
        { content: "12", is_correct: true },
        { content: "14", is_correct: false },
        { content: "16", is_correct: false },
      ],
      topic: "procent"
    },
    {
      content: "Vad är summan av vinklarna i en fyrhörning?",
      explanation: "En fyrhörning har 360° inre vinkelsumma.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "XYZ",
      answers: [
        { content: "180°", is_correct: false },
        { content: "360°", is_correct: true },
        { content: "270°", is_correct: false },
        { content: "90°", is_correct: false },
      ],
      topic: "geometri"
    },
  
    // ===== KVA =====
    {
      content: "Vilket är störst: A = 5⁴, B = 6³",
      explanation: "5⁴ = 625, 6³ = 216 → A är större.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "KVA",
      answers: [
        { content: "A är större", is_correct: true },
        { content: "B är större", is_correct: false },
        { content: "De är lika", is_correct: false },
        { content: "Informationen räcker inte till", is_correct: false },
      ],
      topic: "potenser"
    },
    {
      content: "Vilket är störst: A = 20 % av 300, B = 30 % av 200",
      explanation: "Båda = 60, så de är lika.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "KVA",
      answers: [
        { content: "A är större", is_correct: false },
        { content: "B är större", is_correct: false },
        { content: "De är lika", is_correct: true },
        { content: "Informationen räcker inte till", is_correct: false },
      ],
      topic: "procent"
    },
    {
      content: "Vilket är störst: A = 2/5, B = 0.39",
      explanation: "2/5 = 0.4 → A är större.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "KVA",
      answers: [
        { content: "A är större", is_correct: true },
        { content: "B är större", is_correct: false },
        { content: "De är lika", is_correct: false },
        { content: "Informationen räcker inte till", is_correct: false },
      ],
      topic: "brak"
    },
  
    // ===== NOG =====
    {
      content: "Är x ett primtal? (1) x > 1 (2) x har exakt två positiva delare.",
      explanation: "Påstående 2 definierar primtal.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "NOG",
      answers: [
        { content: "Endast 2 räcker", is_correct: true },
        { content: "Endast 1 räcker", is_correct: false },
        { content: "Båda krävs", is_correct: false },
        { content: "Ingen räcker", is_correct: false },
      ],
      topic: "talteori"
    },
    {
      content: "Är produkten av två udda tal alltid udda? (1) x = 3, (2) y = 5",
      explanation: "Ja, udda × udda = udda. Båda påståendena behövs.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "NOG",
      answers: [
        { content: "Båda krävs", is_correct: true },
        { content: "Endast 1 räcker", is_correct: false },
        { content: "Endast 2 räcker", is_correct: false },
        { content: "Ingen räcker", is_correct: false },
      ],
      topic: "talteori"
    },
    {
      content: "Är a > b? (1) a + b = 10 (2) a - b = 2",
      explanation: "Tillsammans: a = 6, b = 4 → a > b.",
      difficulty: 3,
      type: "multiple_choice",
      question_set: "NOG",
      answers: [
        { content: "Båda krävs", is_correct: true },
        { content: "Endast 1 räcker", is_correct: false },
        { content: "Endast 2 räcker", is_correct: false },
        { content: "Ingen räcker", is_correct: false },
      ],
      topic: "ekvationer"
    },
  
    // ===== DTK =====
    {
      content: "Tabellen visar antalet sålda böcker per månad. Vilken månad såldes flest?",
      explanation: "Leta efter högsta värdet i tabellen.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "DTK",
      answers: [
        { content: "Mars", is_correct: false },
        { content: "Maj", is_correct: true },
        { content: "Juni", is_correct: false },
        { content: "Augusti", is_correct: false },
      ],
      topic: "tabeller"
    },
    {
      content: "Stapeldiagrammet visar invånare per år. Hur många fler fanns 2023 jämfört med 2022?",
      explanation: "Subtrahera 2023 - 2022.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "DTK",
      answers: [
        { content: "500", is_correct: false },
        { content: "1 000", is_correct: true },
        { content: "1 500", is_correct: false },
        { content: "2 000", is_correct: false },
      ],
      topic: "diagram"
    },
    {
      content: "Cirkeldiagrammet visar kostnadsfördelning. Vad kostade transporten om hela summan var 100 000 kr och transport var 25 %?",
      explanation: "25 % av 100 000 = 25 000 kr.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "DTK",
      answers: [
        { content: "20 000 kr", is_correct: false },
        { content: "25 000 kr", is_correct: true },
        { content: "30 000 kr", is_correct: false },
        { content: "35 000 kr", is_correct: false },
      ],
      topic: "diagram"
    },
  
    // ===== ORD =====
    {
      content: "Vad betyder 'efemär'?",
      explanation: "Efemär = kortlivad, tillfällig.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "ORD",
      answers: [
        { content: "Evig", is_correct: false },
        { content: "Kortlivad", is_correct: true },
        { content: "Stabil", is_correct: false },
        { content: "Tung", is_correct: false },
      ],
      topic: "ordkunskap"
    },
    {
      content: "Vad betyder 'analog'?",
      explanation: "Analog = motsats till digital, kontinuerlig.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "ORD",
      answers: [
        { content: "Elektrisk", is_correct: false },
        { content: "Digital", is_correct: false },
        { content: "Kontinuerlig", is_correct: true },
        { content: "Komplicerad", is_correct: false },
      ],
      topic: "ordkunskap"
    },
    {
      content: "Vad betyder 'implicit'?",
      explanation: "Implicit = underförstådd, ej uttryckligen nämnd.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "ORD",
      answers: [
        { content: "Underförstådd", is_correct: true },
        { content: "Tydlig", is_correct: false },
        { content: "Aggressiv", is_correct: false },
        { content: "Motsägelsefull", is_correct: false },
      ],
      topic: "ordkunskap"
    },
  
    // ===== LÄS =====
    {
      content: "Vad var huvudtemat i texten?",
      explanation: "Temat var miljö och hållbarhet.",
      difficulty: 3,
      type: "multiple_choice",
      question_set: "LÄS",
      answers: [
        { content: "Miljö", is_correct: true },
        { content: "Ekonomi", is_correct: false },
        { content: "Teknik", is_correct: false },
        { content: "Historia", is_correct: false },
      ],
      topic: "läsförståelse"
    },
    {
      content: "Vad menas med 'syftet med texten'?",
      explanation: "Syftet är att informera om ett ämne.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "LÄS",
      answers: [
        { content: "Att underhålla", is_correct: false },
        { content: "Att sälja något", is_correct: false },
        { content: "Att informera", is_correct: true },
        { content: "Att förvirra", is_correct: false },
      ],
      topic: "läsförståelse"
    },
    {
      content: "Vad innebär ett referat?",
      explanation: "En kort sammanfattning av en text.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "LÄS",
      answers: [
        { content: "En dikt", is_correct: false },
        { content: "En sammanfattning", is_correct: true },
        { content: "En fråga", is_correct: false },
        { content: "En rubrik", is_correct: false },
      ],
      topic: "läsförståelse"
    },
  
    // ===== MEK =====
    {
      content: "Han blev ___ när han hörde nyheten.",
      explanation: "Förvånad passar in i kontexten.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "MEK",
      answers: [
        { content: "arg", is_correct: false },
        { content: "ledsen", is_correct: false },
        { content: "förvånad", is_correct: true },
        { content: "hungrig", is_correct: false },
      ],
      topic: "ordkunskap"
    },
    {
      content: "Hon studerade flitigt för att ___ provet.",
      explanation: "Klara är korrekt ordval.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "MEK",
      answers: [
        { content: "sova", is_correct: false },
        { content: "klara", is_correct: true },
        { content: "glömma", is_correct: false },
        { content: "läsa", is_correct: false },
      ],
      topic: "ordkunskap"
    },
    {
      content: "Barnen sprang ut på ___ när det ringde ut.",
      explanation: "Skolgården passar i sammanhanget.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "MEK",
      answers: [
        { content: "köket", is_correct: false },
        { content: "skolgården", is_correct: true },
        { content: "butiken", is_correct: false },
        { content: "bussen", is_correct: false },
      ],
      topic: "ordkunskap"
    },
  
    // ===== ELF =====
    {
      content: "What is the synonym of 'huge'?",
      explanation: "'Huge' means very large.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "ELF",
      answers: [
        { content: "Tiny", is_correct: false },
        { content: "Massive", is_correct: true },
        { content: "Small", is_correct: false },
        { content: "Short", is_correct: false },
      ],
      topic: "english"
    },
    {
      content: "Choose the correct sentence:",
      explanation: "'They are going to the store' is correct.",
      difficulty: 2,
      type: "multiple_choice",
      question_set: "ELF",
      answers: [
        { content: "They is going store.", is_correct: false },
        { content: "They are going to the store.", is_correct: true },
        { content: "They goes store.", is_correct: false },
        { content: "They going to store.", is_correct: false },
      ],
      topic: "english"
    },
    {
      content: "What's the opposite of 'early'?",
      explanation: "Opposite of 'early' is 'late'.",
      difficulty: 1,
      type: "multiple_choice",
      question_set: "ELF",
      answers: [
        { content: "Fast", is_correct: false },
        { content: "Soon", is_correct: false },
        { content: "Late", is_correct: true },
        { content: "Prompt", is_correct: false },
      ],
      topic: "english"
    },
  ];

  const seedQuestions = async () => {
    console.log("🚀 Seeding har börjat...");
  
    const topicIds = new Map<string, string>();
    for (const topic of topicData) {
      const id = randomUUID();
      await db.insert(topics).values({ id, name: topic });
      topicIds.set(topic, id);
    }
  
    const questionSetIds = new Map<string, string>();
    for (const set of questionSetData) {
      const id = randomUUID();
      await db.insert(questionSets).values({ id, name: set });
      questionSetIds.set(set, id);
    }
  
    // ✅ Validera att alla topics & question_sets i frågorna existerar i mapparna
    for (const q of questionData) {
      if (!topicIds.has(q.topic)) {
        console.error(`❌ Hittade inte topic: "${q.topic}". Lägg till den i topicData.`);
        process.exit(1);
      }
      if (!questionSetIds.has(q.question_set)) {
        console.error(`❌ Hittade inte question_set: "${q.question_set}". Lägg till den i questionSetData.`);
        process.exit(1);
      }
    }
  
    for (const q of questionData) {
      const questionId = randomUUID();
  
      await db.insert(questions).values({
        id: questionId,
        content: q.content,
        explanation: q.explanation,
        difficulty: q.difficulty,
        type: q.type,
      });
  
      await db.insert(answers).values(
        q.answers.map((a) => ({
          question_id: questionId,
          content: a.content,
          is_correct: a.is_correct,
        }))
      );
  
      await db.insert(questionTopics).values({
        question_id: questionId,
        topic_id: topicIds.get(q.topic)!,
      });
  
      await db.insert(questionSetMembers).values({
        question_id: questionId,
        question_set_id: questionSetIds.get(q.question_set)!,
      });
    }
  
    console.log("✅ Alla frågor, svar, ämnen och delprov är nu inlagda!");
  };
  
  if (require.main === module) {
    seedQuestions().then(() => process.exit(0));
  }
  