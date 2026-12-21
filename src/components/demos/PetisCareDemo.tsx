import { useState, useEffect, FormEvent } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Syringe } from 'lucide-react';

interface CareTask {
  id: string;
  label: string;
  done: boolean;
}

interface Vaccine {
  id: string;
  name: string;
  date: string;
}

interface PetProfile {
  id: string;
  name: string;
  species: string;
  age: string;
  tasks: CareTask[];
  vaccines: Vaccine[];
}

const STORAGE_KEY = 'petis_care_demo_v1';

const DEFAULT_PETS: PetProfile[] = [
  {
    id: 'bruno',
    name: 'Bruno',
    species: 'Shiba Inu',
    age: '2 yrs',
    tasks: [
      { id: 't1', label: 'Morning walk (30 mins)', done: true },
      { id: 't2', label: 'Breakfast — 1 cup kibble', done: true },
      { id: 't3', label: 'Evening grooming & brush', done: false },
    ],
    vaccines: [
      { id: 'v1', name: 'Rabies Booster', date: '2026-08-14' },
      { id: 'v2', name: 'DHPP Annual', date: '2026-11-03' },
    ],
  },
  {
    id: 'milo',
    name: 'Milo',
    species: 'Tabby Cat',
    age: '1.5 yrs',
    tasks: [
      { id: 't4', label: 'Refill fresh water bowl', done: true },
      { id: 't5', label: 'Vitamin treat', done: false },
    ],
    vaccines: [{ id: 'v3', name: 'FVRCP Core', date: '2026-09-20' }],
  },
];

export function PetisCareDemo() {
  const [pets, setPets] = useState<PetProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PetProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back to default seed data
    }
    return DEFAULT_PETS;
  });

  const [activePetId, setActivePetId] = useState<string>(pets[0]?.id ?? 'bruno');
  const [newPetName, setNewPetName] = useState('');
  const [newPetSpecies, setNewPetSpecies] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newVaccine, setNewVaccine] = useState('');
  const [newVaccineDate, setNewVaccineDate] = useState('2027-01-15');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pets));
    } catch {
      // Ignore storage errors
    }
  }, [pets]);

  const activePet = pets.find((p) => p.id === activePetId) ?? pets[0];

  const addPet = (e: FormEvent) => {
    e.preventDefault();
    const name = newPetName.trim();
    const species = newPetSpecies.trim() || 'Companion Pet';
    if (!name) return;
    const pet: PetProfile = {
      id: `pet-${Date.now()}`,
      name,
      species,
      age: 'New',
      tasks: [{ id: `task-${Date.now()}`, label: 'Daily check-in & feeding', done: false }],
      vaccines: [],
    };
    setPets((prev) => [...prev, pet]);
    setActivePetId(pet.id);
    setNewPetName('');
    setNewPetSpecies('');
  };

  const toggleTask = (taskId: string) => {
    if (!activePet) return;
    setPets((prev) =>
      prev.map((pet) =>
        pet.id !== activePet.id
          ? pet
          : {
              ...pet,
              tasks: pet.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
      )
    );
  };

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    const label = newTask.trim();
    if (!label || !activePet) return;
    setPets((prev) =>
      prev.map((pet) =>
        pet.id !== activePet.id
          ? pet
          : {
              ...pet,
              tasks: [...pet.tasks, { id: `task-${Date.now()}`, label, done: false }],
            }
      )
    );
    setNewTask('');
  };

  const removeTask = (taskId: string) => {
    if (!activePet) return;
    setPets((prev) =>
      prev.map((pet) =>
        pet.id !== activePet.id
          ? pet
          : { ...pet, tasks: pet.tasks.filter((t) => t.id !== taskId) }
      )
    );
  };

  const addVaccine = (e: FormEvent) => {
    e.preventDefault();
    const name = newVaccine.trim();
    if (!name || !activePet) return;
    setPets((prev) =>
      prev.map((pet) =>
        pet.id !== activePet.id
          ? pet
          : {
              ...pet,
              vaccines: [...pet.vaccines, { id: `vac-${Date.now()}`, name, date: newVaccineDate }],
            }
      )
    );
    setNewVaccine('');
  };

  if (!activePet) return null;

  const doneCount = activePet.tasks.filter((t) => t.done).length;

  return (
    <div className="space-y-5">
      {/* Pet Selector Tabs + Add Pet */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {pets.map((pet) => (
            <button
              key={pet.id}
              type="button"
              onClick={() => setActivePetId(pet.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors ${
                pet.id === activePet.id
                  ? 'bg-zinc-950 text-white border-zinc-950'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
              }`}
            >
              {pet.name}
              <span className="ml-1.5 text-[11px] opacity-70">{pet.species}</span>
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-zinc-500">
          Saved in browser localStorage
        </span>
      </div>

      {/* Add pet inline form */}
      <form onSubmit={addPet} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input
          type="text"
          value={newPetName}
          onChange={(e) => setNewPetName(e.target.value)}
          placeholder="Add pet name (e.g., Coco)"
          aria-label="New pet name"
          className="sm:col-span-5 px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
        />
        <input
          type="text"
          value={newPetSpecies}
          onChange={(e) => setNewPetSpecies(e.target.value)}
          placeholder="Breed / species"
          aria-label="New pet breed or species"
          className="sm:col-span-4 px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
        />
        <button
          type="submit"
          className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-100 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Pet
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Daily Care Tasks */}
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-zinc-950">
              {activePet.name}&apos;s Daily Care
            </h4>
            <span className="text-xs font-mono text-zinc-500 tabular-nums">
              {doneCount}/{activePet.tasks.length} done
            </span>
          </div>

          <ul className="space-y-2">
            {activePet.tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-zinc-200"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-2 text-left text-xs sm:text-sm min-w-0 flex-1"
                >
                  {task.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                  )}
                  <span className={task.done ? 'line-through text-zinc-400' : 'text-zinc-800'}>
                    {task.label}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => removeTask(task.id)}
                  aria-label={`Remove ${task.label}`}
                  className="p-1 text-zinc-400 hover:text-red-600 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={addTask} className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add feeding or walk task..."
              aria-label="New care task"
              className="flex-1 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 text-xs font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] transition-colors shrink-0"
            >
              Add
            </button>
          </form>
        </div>

        {/* Vaccination Records */}
        <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-zinc-950 inline-flex items-center gap-1.5">
              <Syringe className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Vaccination Log
            </h4>
            <span className="text-xs font-mono text-zinc-500 tabular-nums">
              {activePet.vaccines.length} records
            </span>
          </div>

          <ul className="space-y-2">
            {activePet.vaccines.length === 0 ? (
              <li className="p-3 rounded-lg bg-white border border-zinc-200 text-xs text-zinc-500">
                No vaccination dates logged yet.
              </li>
            ) : (
              activePet.vaccines.map((vac) => (
                <li
                  key={vac.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-zinc-200 text-xs"
                >
                  <span className="font-medium text-zinc-900">{vac.name}</span>
                  <span className="font-mono text-zinc-500 tabular-nums">{vac.date}</span>
                </li>
              ))
            )}
          </ul>

          <form onSubmit={addVaccine} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newVaccine}
              onChange={(e) => setNewVaccine(e.target.value)}
              placeholder="Vaccine name"
              aria-label="Vaccine name"
              className="sm:col-span-5 px-3 py-2 text-xs bg-white border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
            <input
              type="date"
              value={newVaccineDate}
              onChange={(e) => setNewVaccineDate(e.target.value)}
              aria-label="Vaccine date"
              className="sm:col-span-4 px-2.5 py-2 text-xs font-mono bg-white border border-zinc-200 rounded-lg focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="submit"
              className="sm:col-span-3 px-3 py-2 text-xs font-medium text-white bg-zinc-950 rounded-lg hover:bg-[#2563EB] transition-colors"
            >
              Log
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
