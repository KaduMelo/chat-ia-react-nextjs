import { useState } from 'react';

export default function Home() {
    const [q, setQ] = useState('');
    const [resp, setResp] = useState<any>(null);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

    async function send() {
        if (!q) return;
        const payload = {
            userId: 'pm-demo-1',
            productId: 'product-demo-1',
            question: q
        };
        const r = await fetch(`${apiUrl}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await r.json();
        setResp(data);
    }

    return (
        <main className="min-h-screen p-6 bg-gray-50">
            <h1 className="text-2xl font-semibold mb-4">Chat IA — PM (MVP)</h1>
            <div className="mb-4">
                <textarea
                    rows={4}
                    className="w-full border rounded p-2"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Pergunte algo sobre seu produto..."
                />
            </div>
            <div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={send}>
                    Enviar
                </button>
            </div>

            <section className="mt-6">
                {resp ? (
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="font-semibold">Resumo Executivo</h2>
                        <p>{resp.summary}</p>

                        <h3 className="mt-3 font-semibold">Pontos-chave</h3>
                        <ul className="list-disc ml-6">
                            {resp.keyPoints?.map((p: string, i: number) => (
                                <li key={i}>{p}</li>
                            ))}
                        </ul>

                        <h3 className="mt-3 font-semibold">Sugestões acionáveis</h3>
                        <ul className="list-decimal ml-6">
                            {resp.actions?.map((a: string, i: number) => (
                                <li key={i}>{a}</li>
                            ))}
                        </ul>

                        <h3 className="mt-3 font-semibold">Perguntas de seguimento</h3>
                        <ul className="ml-6">
                            {resp.followUps?.map((f: string, i: number) => (
                                <li key={i}>{f}</li>
                            ))}
                        </ul>

                        <p className="mt-3 text-sm text-red-600">{resp.limitations}</p>
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">Nenhuma resposta ainda.</p>
                )}
            </section>
        </main>
    );
}
