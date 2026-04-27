import { useState } from 'react';
import { ReactFlow, Background, Controls } from '@xyflow/react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import '@xyflow/react/dist/style.css';

// 1. THE GOOGLE AI REQUIREMENT
const API_KEY = "YOUR_API_KEY_HERE"; // <--- PASTE YOUR KEY HERE
const genAI = new GoogleGenerativeAI(API_KEY);

export default function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const [formData, setFormData] = useState({ skills: '', goal: '', knowledge_level: 'Low' });

  // 3-second loading for Auth buttons
  const handleProfileClick = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(2); }, 3000);
  };

  // Immediate advance for skipping Auth
  const handleSkipAuth = () => {
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const prompt = `Knowledge Level: ${formData.knowledge_level}. Skills: ${formData.skills}. Goal: ${formData.goal}. Return strictly JSON. If Low, return {"assigned_track": "Sandbox", "issue_title": "Setup Basics", "issue_description": "Learn the fundamentals.", "acceptance_criteria": ["Complete setup", "Write syntax"], "starter_code": "print('hello world')", "roadmap_steps": [{"id": "1", "title": "Core Syntax", "description": "Master variables and logic."}, {"id": "2", "title": "Data Structures", "description": "Arrays and objects."}]}. If High, return {"assigned_track": "Roadmap", "roadmap_steps": [{"id": "1", "title": "Advanced Architecture", "description": "Design scalable systems."}, {"id": "2", "title": "Deployment", "description": "Push to production."}]}`;

      const aiResult = await model.generateContent(prompt);
      const cleanJson = aiResult.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
      setResult(JSON.parse(cleanJson));

      setLoading(false);
      setStep(3);

    } catch (error) {
      console.warn("API Error or Rate Limit. Using Fail-Safe Demo Data.");

      const mockData = formData.knowledge_level === 'High'
        ? {
          "assigned_track": "Roadmap",
          "roadmap_steps": [
            { "id": "1", "title": "System Architecture", "description": "Design scalable data pipelines." },
            { "id": "2", "title": "Cloud Integration", "description": "Deploy to GCP/AWS." },
            { "id": "3", "title": "Optimization", "description": "Reduce latency in systems." }
          ]
        }
        : {
          "assigned_track": "Sandbox",
          "issue_title": "Foundational Coding",
          "issue_description": "Let's make sure your basic syntax is solid.",
          "acceptance_criteria": ["Write a script", "Follow naming conventions"],
          "starter_code": "def main():\n  pass\n\nif __name__ == '__main__':\n  main()",
          "roadmap_steps": [
            { "id": "1", "title": "Master Syntax", "description": "Variables, loops, and logic." },
            { "id": "2", "title": "Data Structures", "description": "Understand arrays and hashmaps." },
            { "id": "3", "title": "Algorithms", "description": "Basic sorting and searching." }
          ]
        };

      setTimeout(() => {
        setResult(mockData);
        setLoading(false);
        setStep(3);
      }, 1500);
    }
  };

  const getNodesAndEdges = () => {
    const steps = result?.roadmap_steps || [];
    const initialNodes = steps.map((s, i) => ({
      id: s.id || String(i),
      position: { x: 150, y: i * 150 + 50 },
      data: {
        label:
          <div className="text-left p-2">
            <strong className="text-gray-800 block">{s.title}</strong>
            <span className="text-xs text-gray-500 mt-1 block">{s.description}</span>
          </div>
      },
      style: { background: '#ffffff', border: '2px solid #8FBC8F', borderRadius: '6px', width: 250, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }
    }));
    const initialEdges = steps.slice(0, -1).map((s, i) => ({
      id: `e${s.id}-${steps[i + 1].id}`,
      source: s.id || String(i),
      target: steps[i + 1].id || String(i + 1),
      animated: true,
      style: { stroke: '#b19cd9', strokeWidth: 3 }
    }));
    return { initialNodes, initialEdges };
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 font-sans text-gray-800">
      <div className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-[#7AB899] via-[#8FBC8F] to-[#b19cd9] drop-shadow-sm">
          TalentGrid
        </h1>
        <p className="text-gray-500 font-medium mt-1">Strategic Career Development</p>
      </div>

      {/* STEP 1: AUTH */}
      {step === 1 && !loading && (
        <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 w-full max-w-xl text-center">
          <h2 className="text-2xl font-semibold mb-8">Connect Your Profile</h2>
          <button onClick={handleProfileClick} className="w-full bg-[#24292e] text-white p-4 rounded-md font-medium mb-4 hover:bg-gray-800 transition">Connect GitHub</button>
          <button onClick={handleProfileClick} className="w-full bg-[#0a66c2] text-white p-4 rounded-md font-medium mb-6 hover:bg-blue-700 transition">Connect LinkedIn</button>
          <button onClick={handleSkipAuth} className="text-sm text-gray-500 hover:text-gray-800 underline transition">Continue without connecting</button>
        </div>
      )}

      {/* STEP 2: FORM */}
      {step === 2 && !loading && (
        <form onSubmit={handleSubmit} className="bg-white p-10 rounded-md shadow-sm border border-gray-100 w-full max-w-xl">
          <button type="button" onClick={() => setStep(1)} className="text-sm text-gray-400 mb-6 hover:text-gray-800 flex items-center transition">
            <span className="mr-1">←</span> Back
          </button>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Primary Skills</label>
            <input
              type="text"
              placeholder="e.g., Python, React, SQL"
              className="w-full border border-gray-200 p-4 rounded-md placeholder-gray-400 focus:outline-none focus:border-[#b19cd9] focus:ring-1 focus:ring-[#b19cd9]"
              value={formData.skills}
              onChange={e => setFormData({ ...formData, skills: e.target.value })}
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Career Objective</label>
            <input
              type="text"
              placeholder="e.g., Senior Data Analyst, Full-Stack Engineer"
              className="w-full border border-gray-200 p-4 rounded-md placeholder-gray-400 focus:outline-none focus:border-[#b19cd9] focus:ring-1 focus:ring-[#b19cd9]"
              value={formData.goal}
              onChange={e => setFormData({ ...formData, goal: e.target.value })}
              required
            />
          </div>
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Knowledge Level</label>
            <select
              className="w-full border border-gray-200 p-4 rounded-md focus:outline-none focus:border-[#b19cd9] focus:ring-1 focus:ring-[#b19cd9]"
              value={formData.knowledge_level}
              onChange={e => setFormData({ ...formData, knowledge_level: e.target.value })}
            >
              <option value="Low">Low (Fundamentals)</option>
              <option value="High">High (Advanced)</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-[#b19cd9] text-white p-4 rounded-md font-bold text-lg disabled:opacity-50 hover:bg-purple-400 transition">
            Generate Career Path
          </button>
        </form>
      )}

      {loading && (
        <div className="text-center mt-12 flex flex-col items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#b19cd9] mb-4"></div>
          <div className="text-[#b19cd9] font-medium text-xl">Analyzing Data...</div>
        </div>
      )}

      {/* STEP 3: THE Y-FORK INTERMEDIATE SCREEN */}
      {step === 3 && result?.assigned_track === 'Sandbox' && (
        <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 w-full max-w-xl text-center relative">
          <button onClick={() => setStep(2)} className="absolute top-6 left-6 text-sm text-gray-400 hover:text-gray-800 transition">← Back</button>

          <span className="bg-purple-100 text-purple-800 text-xs font-bold px-3 py-1 rounded-full mb-6 mt-4 inline-block tracking-wider uppercase">Sandbox Track</span>
          <h2 className="text-3xl font-bold mb-4 text-gray-900">Path Generated</h2>
          <p className="text-gray-600 mb-8 text-lg">Let's verify your fundamentals with a hands-on exercise.</p>

          <div className="bg-[#F0F7F4] border border-[#C1E1C1] rounded-md p-6 mb-8 text-left">
            <h3 className="font-semibold text-[#5A9E7D] mb-3">Recommended Pre-Reading:</h3>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex items-center"><span className="text-[#8FBC8F] mr-2">✦</span> Introduction to {formData.skills || 'Core Concepts'}</li>
              <li className="flex items-center"><span className="text-[#8FBC8F] mr-2">✦</span> Environment Setup & Best Practices</li>
              <li className="flex items-center"><span className="text-[#8FBC8F] mr-2">✦</span> Common Syntax Pitfalls</li>
            </ul>
          </div>

          <button onClick={() => setStep(4)} className="w-full bg-[#8FBC8F] text-white p-4 rounded-md font-bold text-lg hover:bg-[#7AB899] transition">Enter Interactive Sandbox ↗</button>
        </div>
      )}

      {step === 3 && result?.assigned_track === 'Roadmap' && (
        <div className="bg-white p-10 rounded-md shadow-sm border border-gray-100 w-full max-w-xl text-center relative">
          <button onClick={() => setStep(2)} className="absolute top-6 left-6 text-sm text-gray-400 hover:text-gray-800 transition">← Back</button>

          <span className="bg-[#C1E1C1] text-[#5A9E7D] text-xs font-bold px-3 py-1 rounded-full mb-6 mt-4 inline-block tracking-wider uppercase">Roadmap Track</span>
          <h2 className="text-3xl font-bold mb-4 text-gray-900">Profile Analyzed</h2>
          <p className="text-gray-600 mb-8 text-lg">Based on your skills, we've bypassed the basics. Here is your advanced trajectory.</p>
          <button onClick={() => setStep(4)} className="w-full bg-[#b19cd9] text-white p-4 rounded-md font-bold text-lg hover:bg-purple-400 transition">View Advanced Roadmap ↗</button>
        </div>
      )}

      {/* STEP 4: FINAL DESTINATIONS */}
      {step === 4 && result?.assigned_track === 'Sandbox' && (
        <div className="w-full max-w-4xl bg-white p-10 rounded-md shadow-sm border border-gray-100 relative">
          <button onClick={() => setStep(2)} className="absolute top-6 left-6 text-sm text-gray-400 hover:text-gray-800 transition">← Back to Profile</button>

          <div className="mt-8">
            <span className="bg-purple-100 text-purple-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Sandbox Track</span>
            <h2 className="text-3xl font-bold mt-6 text-gray-900">{result.issue_title}</h2>
            <p className="text-gray-600 mt-3 mb-8 text-lg">{result.issue_description}</p>

            <h3 className="font-semibold text-sm uppercase text-gray-400 mb-3 tracking-wider">Starter Code</h3>
            <pre className="bg-gray-900 text-gray-100 p-6 rounded-md text-sm mb-10 overflow-x-auto shadow-inner"><code>{result.starter_code}</code></pre>

            <div className="border-t border-gray-100 pt-8 mt-4 text-center">
              <p className="text-gray-500 mb-4">Mastered the basics? Ready for the full path?</p>
              <button
                onClick={() => setResult({ ...result, assigned_track: 'Roadmap' })}
                className="w-full md:w-auto px-8 py-4 bg-[#8FBC8F] text-white rounded-md font-bold text-lg hover:bg-[#7AB899] transition shadow-sm"
              >
                Unlock Full Roadmap →
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 4 && result?.assigned_track === 'Roadmap' && (
        <div className="w-full max-w-5xl bg-white rounded-md shadow-sm border border-gray-100 p-8 relative">
          <button onClick={() => setStep(2)} className="absolute top-8 left-8 text-sm text-gray-400 hover:text-gray-800 transition z-10">← Back to Profile</button>

          <div className="flex justify-between items-center mb-6 pl-24">
            <span className="bg-[#C1E1C1] text-[#5A9E7D] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider inline-block">Advanced Roadmap</span>
            <h2 className="text-2xl font-bold text-gray-900 hidden md:block">Your Learning Path</h2>
            <div className="w-32"></div>
          </div>

          <div style={{ height: '600px', width: '100%' }} className="border border-gray-200 rounded-lg bg-gray-50 mb-8 shadow-inner">
            <ReactFlow nodes={getNodesAndEdges().initialNodes} edges={getNodesAndEdges().initialEdges} fitView>
              <Background color="#e2e8f0" gap={16} />
              <Controls />
            </ReactFlow>
          </div>

          <div className="text-center">
            <button onClick={() => alert("Launching Interactive Cloud Demo...")} className="w-full md:w-auto px-12 py-4 bg-gray-900 text-white rounded-md font-bold text-lg hover:bg-gray-800 transition shadow-md">
              Launch Mock Demo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}