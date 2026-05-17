export const EVENT_TYPES = [
  { key: 'wedding', label: 'Wedding' },
  { key: 'corporate', label: 'Corporate' },
  { key: 'party', label: 'Private Party' },
  { key: 'charity', label: 'Charity' },
];

export const SERVICES = [
  { id: 'dj', name: 'DJ & Music', category: 'Entertainment', description: 'Professional DJ with full sound system', price: 500 },
  { id: 'band', name: 'Live Band', category: 'Entertainment', description: 'A live band to perform at your event', price: 1500 },
  { id: 'photo', name: 'Photography', category: 'Media', description: 'Professional photographer capturing every moment', price: 800 },
  { id: 'video', name: 'Videography', category: 'Media', description: 'Cinematic video coverage of your event', price: 1200 },
  { id: 'catering', name: 'Full Catering', category: 'Food', description: 'Multi-course dinner with drinks', price: 2000 },
  { id: 'cake', name: 'Custom Cake', category: 'Food', description: 'Tailored cake design for your event', price: 300 },
  { id: 'decor', name: 'Decorations', category: 'Venue', description: 'Flowers, candles, and themed decor', price: 600 },
  { id: 'lights', name: 'Light Show', category: 'Venue', description: 'Dynamic lighting and effects', price: 400 },
  { id: 'transport', name: 'Transport', category: 'Logistics', description: 'Shuttle service for your guests', price: 700 },
  { id: 'host', name: 'Host / MC', category: 'Entertainment', description: 'Professional host to guide the evening', price: 400 },
];

export const BASE_TASKS = [
  'Clean the venue',
  'Set up tables and chairs',
  'Prepare welcome area',
  'Coordinate with staff',
  'Final walkthrough',
];

export const SERVICE_TASKS = {
  dj: ['Set up DJ booth', 'Test sound system', 'Prepare playlist'],
  band: ['Set up stage', 'Sound check with band'],
  photo: ['Brief the photographer', 'Prepare shot list'],
  video: ['Set up cameras', 'Brief the videographer'],
  catering: ['Confirm menu', 'Set up kitchen', 'Arrange serving stations'],
  cake: ['Confirm cake design', 'Set up cake table'],
  decor: ['Arrange flowers', 'Set up decor pieces'],
  lights: ['Install lighting', 'Test light show'],
  transport: ['Coordinate shuttle schedule', 'Confirm drivers'],
  host: ['Brief the host', 'Prepare schedule of events'],
};

export function generateTasks(eventName, eventDate, selectedServices) {
  let taskId = 1;
  const tasks = [];

  BASE_TASKS.forEach((name) => {
    tasks.push({ id: taskId++, name, source: 'base', completed: false });
  });

  selectedServices.forEach((serviceId) => {
    const service = SERVICES.find((s) => s.id === serviceId);
    const serviceTasks = SERVICE_TASKS[serviceId] || [];
    serviceTasks.forEach((name) => {
      tasks.push({ id: taskId++, name, source: service ? service.name : serviceId, completed: false });
    });
  });

  const totalPrice = selectedServices.reduce((sum, serviceId) => {
    const service = SERVICES.find((s) => s.id === serviceId);
    return sum + (service ? service.price : 0);
  }, 0);

  return { eventName, eventDate, tasks, totalPrice };
}
