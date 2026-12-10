export const Accordion = () => {
  const [openId, setOpenId] = useState(null);

  const questions = [
    {
      id: 1,
      question: "What is React?",
      answer: "React is a JavaScript library for building UI.",
    },
    {
      id: 2,
      question: "What is useState?",
      answer: "useState is a React Hook used to manage state.",
    },
    {
      id: 3,
      question: "What is batching?",
      answer: "React can group multiple state updates before rendering.",
    },
  ];

  const handleToggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div>
      {questions.map((item) => (
        <div key={item.id}>
          <button onClick={() => handleToggle(item.id)}>{item.question}</button>

          {openId === item.id && <p>{item.answer}</p>}
        </div>
      ))}
    </div>
  );
};
import { useState } from "react";
