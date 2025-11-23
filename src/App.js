// src/App.js
import React, { usePersistentState } from 'react';
import { LayoutDashboard, Package, Layers, Recycle, Truck, CheckCircle } from 'lucide-react';
import { usePersistentState, generateId, getDate } from './utils/usePersistentState';

// 🛑 IMPORTACIONES CORREGIDAS: Usamos el nombre sin extensión (.js) para máxima compatibilidad
import { Dashboard } from './components/Dashboard';
import { InventoryView, RecyclingView, ShippingView } from './components/InventoryViews';


const App = () => {
    const [view, setView] = usePersistentState('dashboard');
    const [toast, setToast] = usePersistentState(null);

    // Estados persistentes (se guardan en localStorage)
    const [bobinas, setBobinas] = usePersistentState('btb_bobinas_v4', []);
    const [mp, setMp] = usePersistentState('btb_mp_v4', []);
    const [mermas, setMermas] = usePersistentState('btb_mermas_v4', []);
    const [embarques, setEmbarques] = usePersistentState('btb_embarques_v4', []);

    const notify = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    // --- Funciones CRUD ---
    const addEntry = (type, data) => {
        const item = { ...data, id: generateId(type), date: getDate(), status: 'Liberado' };
        if(type === 'BOB') setBobinas([item, ...bobinas]);
        if(type === 'MP') setMp([item, ...mp]);
        if(type === 'SHIP') setEmbarques([item, ...embarques]);
        notify('Registro creado y guardado.');
    };

    const deleteEntry = (type, id) => {
        const confirmDelete = window.confirm("¿Estás seguro de que quieres eliminar este registro de forma permanente?");
        if (!confirmDelete) return;

        if(type === 'BOB') setBobinas(bobinas.filter(item => item.id !== id));
        if(type === 'MP') setMp(mp.filter(item => item.id !== id));
        if(type === 'REC') setMermas(mermas.filter(item => item.id !== id));
        if(type === 'SHIP') setEmbarques(embarques.filter(item => item.id !== id));

        notify('Registro eliminado exitosamente.');
    };

    const addReciclaje = (peso) => {
        const item = { id: generateId('REC'), peso: parseFloat(peso), date: getDate(), type: 'Recuperado' };
        setMermas([item, ...mermas]);
        // Registra el material recuperado como Materia Prima también
        setMp([{ id: generateId('MP-REC'), desc: 'Pellet Recuperado', cant: parseFloat(peso), lote: 'REC-INT', status: 'Recuperado', date: getDate() }, ...mp]);
        notify(`Procesado: ${peso}kg recuperados`);
    };

    const createReport = (title, data) => {
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Reporte - ${title}</title>
                    <style>
                        @media print {
                            body { font-family: sans-serif; margin: 15px; color: #333; }
                            h1 { color: #333; border-bottom: 2px solid #ccc; padding-bottom: 5px; margin-bottom: 20px; font-size: 24px;}
                            h2 { font-size: 18px; margin-top: 20px; }
                            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                            th { background-color: #f8f8f8; font-weight: 600; }
                            .info { margin-bottom: 20px; font-size: 14px; }
                        }
                    </style>
                </head>
                <body>
                    <h1>${title}</h1>
                    <div class="info">
                        <p><strong>Fecha de Generación:</strong> ${new Date().toLocaleString('es-MX')}</p>
                        <p><strong>Total de Registros:</strong> ${data.length}</p>
                    </div>
                    <h2>Detalle:</h2>
                    <table>
                        <thead>
                            <tr>
                                ${Object.keys(data[0] || {}).map(key => `<th>${key.toUpperCase()}</th>`).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map(row => `
                                <tr>
                                    ${Object.values(row).map(val => `<td>${val}</td>`).join('')}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    };

    // Renderizado de vistas basado en el estado `view`
    const renderView = () => {
        const props = { addEntry, deleteEntry, notify, createReport };
        switch (view) {
            case 'dashboard': return <Dashboard mp={mp} bobinas={bobinas} mermas={mermas} {...props}/>;
            case 'mp': return <InventoryView type="MP" data={mp} {...props}/>;
            case 'bobinas': return <InventoryView type="BOB" data={bobinas} {...props}/>;
            case 'reciclaje': return <RecyclingView mermas={mermas} addReciclaje={addReciclaje} {...props}/>;
            case 'embarques': return <ShippingView embarques={embarques} {...props}/>;
            default: return <Dashboard mp={mp} bobinas={bobinas} mermas={mermas} {...props}/>;
        }
    };

    return (
        <div className="flex min-h-screen">
            {/* SIDEBAR OSCURO */}
            <aside className="no-print w-20 lg:w-64 sidebar fixed h-full z-50 flex flex-col pt-6 shadow-xl">
                <div className="px-6 mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-orange flex items-center justify-center text-white font-bold shadow-lg shadow-accent-orange/30">B</div>
                    <span className="text-xl font-bold text-sidebar-text-light hidden lg:block tracking-tight">BagToBag</span>
                </div>

                <nav className="px-4 space-y-3 flex-1">
                    {[
                        {id:'dashboard', icon:LayoutDashboard, label:'Dashboard'},
                        {id:'mp', icon:Package, label:'Materia Prima'},
                        {id:'bobinas', icon:Layers, label:'Bobinas'},
                        {id:'reciclaje', icon:Recycle, label:'Reciclaje'},
                        {id:'embarques', icon:Truck, label:'Logística'},
                    ].map((item) => (
                        <button
                            key={item.id} onClick={()=>setView(item.id)}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 sidebar-nav-item ${view===item.id ? 'active' : ''}`}
                        >
                            <item.icon size={22} className={`${view===item.id ? 'sidebar-icon-active' : 'text-gray-400'} group-hover:text-white transition-colors`}/>
                            <span className={`hidden lg:block text-sm font-medium ${view===item.id ? 'text-white' : 'text-gray-400'} group-hover:text-white`}>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>

            {/* CONTENIDO PRINCIPAL */}
            <main className="flex-1 ml-20 lg:ml-64 p-6 lg:p-10 overflow-y-auto h-screen relative z-10">
                {renderView()}
            </main>

            {/* NOTIFICACIÓN TOAST */}
            {toast && (
                <div className={`fixed top-6 right-6 z-[100] bg-white/90 border border-gray-200 text-main-dark px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 fade-in no-print ${toast.type === 'error' ? 'text-red-600 border-red-200' : 'text-green-600 border-green-200'}`}>
                    <CheckCircle className={toast.type === 'error' ? 'text-red-500' : 'text-green-500'} size={20}/>
                    <span className="font-medium text-sm">{toast.msg}</span>
                </div>
            )}
        </div>
    );
}

export default App;
