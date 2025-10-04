"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  XMarkIcon,
  FireIcon,
  BanknotesIcon,
  ChartBarIcon,
  CurrencyEuroIcon,
  FunnelIcon
} from "@heroicons/react/24/outline";

import { supabase } from "@/lib/supabase";
import { Repostaje, Coche } from "@/lib/types";

export default function RepostajesPage() {
  const [repostajes, setRepostajes] = useState<Repostaje[]>([]);
  const [coches, setCoches] = useState<Coche[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingRepostaje, setEditingRepostaje] = useState<Repostaje | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: string; info: string }>({ show: false, id: '', info: '' });
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 10;
  const [filtros, setFiltros] = useState({
    id_coche: "",
    fecha_desde: "",
    fecha_hasta: "",
    gasolinera: ""
  });
  const [formData, setFormData] = useState({
    id_coche: "",
    fecha: new Date().toISOString().split('T')[0],
    km_actual: "",
    litros: "",
    precio_litro: "",
    costo_sin_descuento: "",
    descuento: "0",
    costo_real: "",
    pagado_por_mi: "",
    pagado_por_otros: "0",
    gasolinera: "",
    nota: ""
  });

  // Métricas del mes actual
  const [metricas, setMetricas] = useState({
    gastoTotal: 0,
    consumoMedio: 0,
    precioMedio: 0,
    costePorKm: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      
      try {
        // Obtener coches
        const { data: cochesData, error: cochesError } = await supabase
          .from("coches")
          .select("*")
          .order("nombre");

        if (cochesError) {
          console.error("Error al cargar coches:", cochesError);
        }

        // Obtener repostajes con información del coche
        const { data: repostajesData, error: repostajesError } = await supabase
          .from("repostajes")
          .select("*, coche:coches(*)")
          .order("fecha", { ascending: false });

        if (repostajesError) {
          console.error("Error al cargar repostajes:", repostajesError);
          // Si la tabla no existe, mostrar alerta al usuario
          if (repostajesError.message.includes("does not exist")) {
            alert("⚠️ La tabla 'repostajes' no existe en Supabase. Por favor, ejecuta el script SQL: sql/create_repostajes_table.sql");
          }
        }

        setCoches(cochesData || []);
        setRepostajes(repostajesData || []);
        
        // Si solo hay un coche, seleccionarlo automáticamente
        if (cochesData && cochesData.length === 1) {
          setFormData(prev => ({ ...prev, id_coche: cochesData[0].id }));
        }
      } catch (error) {
        console.error("Error inesperado:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calcularMetricas = useCallback((repostajesData: Repostaje[]) => {
    console.log("📊 Calculando métricas con", repostajesData.length, "repostajes");
    
    if (repostajesData.length === 0) {
      setMetricas({
        gastoTotal: 0,
        consumoMedio: 0,
        precioMedio: 0,
        costePorKm: 0
      });
      return;
    }
    
    // Gasto total
    const gastoTotal = repostajesData.reduce((sum, r) => {
      const costo = Number(r.costo_real) || 0;
      return sum + costo;
    }, 0);
    
    console.log("💰 Gasto total calculado:", gastoTotal);

    // Precio medio por litro (solo de repostajes con litros registrados)
    const repostajesConLitros = repostajesData.filter(r => r.litros && r.litros > 0);
    const precioMedio = repostajesConLitros.length > 0
      ? repostajesConLitros.reduce((sum, r) => sum + (Number(r.precio_litro) || 0), 0) / repostajesConLitros.length
      : 0;

    console.log("⛽ Precio medio por litro:", precioMedio, `(${repostajesConLitros.length} repostajes con litros)`);

    // Consumo medio (L/100 km) - solo considerar repostajes con litros
    let consumoMedio = 0;
    if (repostajesConLitros.length >= 2) {
      // Ordenar por km
      const ordenados = [...repostajesConLitros].sort((a, b) => a.km_actual - b.km_actual);
      const primerKm = ordenados[0].km_actual;
      const ultimoKm = ordenados[ordenados.length - 1].km_actual;
      const kmRecorridos = ultimoKm - primerKm;
      const litrosTotales = repostajesConLitros.reduce((sum, r) => sum + (Number(r.litros) || 0), 0);
      
      console.log("🛣️ KM recorridos:", kmRecorridos, "Litros totales:", litrosTotales);
      
      if (kmRecorridos > 0 && litrosTotales > 0) {
        consumoMedio = (litrosTotales / kmRecorridos) * 100;
      }
    }

    console.log("📈 Consumo medio:", consumoMedio);

    // Coste por kilómetro (todos los repostajes)
    let costePorKm = 0;
    if (repostajesData.length >= 2) {
      const ordenados = [...repostajesData].sort((a, b) => a.km_actual - b.km_actual);
      const primerKm = ordenados[0].km_actual;
      const ultimoKm = ordenados[ordenados.length - 1].km_actual;
      const kmRecorridos = ultimoKm - primerKm;
      
      if (kmRecorridos > 0) {
        costePorKm = gastoTotal / kmRecorridos;
      }
    }

    console.log("💵 Coste por km:", costePorKm);

    setMetricas({
      gastoTotal,
      consumoMedio,
      precioMedio,
      costePorKm
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nuevoRepostaje = {
      id_coche: formData.id_coche,
      fecha: formData.fecha,
      km_actual: parseFloat(formData.km_actual),
      litros: formData.litros ? parseFloat(formData.litros) : null,
      precio_litro: formData.precio_litro ? parseFloat(formData.precio_litro) : null,
      costo_sin_descuento: parseFloat(formData.costo_sin_descuento),
      descuento: parseFloat(formData.descuento),
      costo_real: parseFloat(formData.costo_real),
      pagado_por_mi: parseFloat(formData.pagado_por_mi),
      pagado_por_otros: parseFloat(formData.pagado_por_otros),
      gasolinera: formData.gasolinera || null,
      nota: formData.nota || null
    };

    if (editingRepostaje) {
      // Actualizar repostaje existente
      const { error: updateError } = await supabase
        .from("repostajes")
        .update(nuevoRepostaje)
        .eq("id", editingRepostaje.id);

      if (updateError) {
        alert("Error al actualizar repostaje: " + updateError.message);
        return;
      }

      // Si cambió el kilometraje, actualizar también en kilometrajes
      if (nuevoRepostaje.km_actual !== editingRepostaje.km_actual) {
        // Buscar si existe un registro de kilometraje del mismo día y coche
        const { data: kmExistente } = await supabase
          .from("coche_kilometrajes")
          .select("id")
          .eq("id_coche", nuevoRepostaje.id_coche)
          .eq("fecha", nuevoRepostaje.fecha)
          .eq("km", editingRepostaje.km_actual)
          .single();

        if (kmExistente) {
          // Actualizar el registro existente
          await supabase
            .from("coche_kilometrajes")
            .update({ km: nuevoRepostaje.km_actual })
            .eq("id", kmExistente.id);
        }
      }
    } else {
      // Insertar nuevo repostaje
      const { error: insertError } = await supabase
        .from("repostajes")
        .insert(nuevoRepostaje);

      if (insertError) {
        alert("Error al guardar repostaje: " + insertError.message);
        return;
      }

      // Insertar también en kilometraje automáticamente
      const nuevoKilometraje = {
        id_coche: nuevoRepostaje.id_coche,
        fecha: nuevoRepostaje.fecha,
        km: nuevoRepostaje.km_actual,
        nota: `Repostaje ${formData.gasolinera ? `en ${formData.gasolinera}` : ''} ${formData.litros ? `(${formData.litros}L)` : ''}`.trim()
      };

      const { error: kmError } = await supabase
        .from("coche_kilometrajes")
        .insert(nuevoKilometraje);

      if (kmError) {
        console.error("Error al registrar kilometraje:", kmError);
        // No mostramos error al usuario, el repostaje sí se guardó
      }
    }

      // Recargar datos
      const { data: repostajesData } = await supabase
        .from("repostajes")
        .select("*, coche:coches(*)")
        .order("fecha", { ascending: false });
      
      setRepostajes(repostajesData || []);
      handleCancel();
  };

  const handleEdit = (repostaje: Repostaje) => {
    setEditingRepostaje(repostaje);
    setFormData({
      id_coche: repostaje.id_coche,
      fecha: repostaje.fecha,
      km_actual: repostaje.km_actual.toString(),
      litros: repostaje.litros ? repostaje.litros.toString() : "",
      precio_litro: repostaje.precio_litro ? repostaje.precio_litro.toString() : "",
      costo_sin_descuento: repostaje.costo_sin_descuento.toString(),
      descuento: repostaje.descuento.toString(),
      costo_real: repostaje.costo_real.toString(),
      pagado_por_mi: repostaje.pagado_por_mi.toString(),
      pagado_por_otros: repostaje.pagado_por_otros.toString(),
      gasolinera: repostaje.gasolinera || "",
      nota: repostaje.nota || ""
    });
  };

  const handleDeleteClick = (repostaje: Repostaje) => {
    const info = `${new Date(repostaje.fecha).toLocaleDateString('es-ES')} - ${repostaje.gasolinera || 'Sin gasolinera'} - ${formatCurrency(repostaje.costo_real)}`;
    setDeleteConfirm({
      show: true,
      id: repostaje.id,
      info
    });
  };

  const handleDeleteConfirm = async () => {
    const { error } = await supabase.from("repostajes").delete().eq("id", deleteConfirm.id);
    if (error) {
      alert("Error al eliminar repostaje: " + error.message);
    } else {
      const nuevosRepostajes = repostajes.filter(r => r.id !== deleteConfirm.id);
      setRepostajes(nuevosRepostajes);
    }
    setDeleteConfirm({ show: false, id: '', info: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm({ show: false, id: '', info: '' });
  };

  const handleCancel = () => {
    setEditingRepostaje(null);
    setFormData({
      id_coche: "",
      fecha: new Date().toISOString().split('T')[0],
      km_actual: "",
      litros: "",
      precio_litro: "",
      costo_sin_descuento: "",
      descuento: "0",
      costo_real: "",
      pagado_por_mi: "",
      pagado_por_otros: "0",
      gasolinera: "",
      nota: ""
    });
  };

  // Auto-calcular precio por litro cuando cambian litros o costo_real
  useEffect(() => {
    if (formData.litros && formData.costo_real) {
      const litros = parseFloat(formData.litros);
      const costoReal = parseFloat(formData.costo_real);
      if (litros > 0 && costoReal > 0) {
        const precioLitro = costoReal / litros;
        setFormData(prev => ({ ...prev, precio_litro: precioLitro.toFixed(3) }));
      }
    } else {
      // Limpiar precio_litro si no hay litros
      setFormData(prev => ({ ...prev, precio_litro: "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.litros, formData.costo_real]);

  // Auto-calcular costo_real cuando cambian costo_sin_descuento o descuento
  useEffect(() => {
    if (formData.costo_sin_descuento) {
      const costoSinDesc = parseFloat(formData.costo_sin_descuento);
      const descuento = parseFloat(formData.descuento) || 0;
      const costoReal = costoSinDesc - descuento;
      setFormData(prev => ({ ...prev, costo_real: costoReal.toFixed(2) }));
    }
  }, [formData.costo_sin_descuento, formData.descuento]);

  const formatNumber = (num: number, decimals: number = 2) => {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(num);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(num);
  };

  // ========== FUNCIONES PARA ANÁLISIS Y GRÁFICOS ==========

  // Obtener datos para gráfico de evolución de precio por litro
  const getPrecioEvolucion = () => {
    if (repostajes.length === 0) return [];
    
    // Ordenar por fecha ascendente y filtrar solo los que tienen precio_litro
    const ordenados = [...repostajes]
      .filter(r => r.precio_litro && r.precio_litro > 0)
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
    
    return ordenados.map(r => ({
      fecha: r.fecha,
      precio: r.precio_litro!,
      fechaCorta: new Date(r.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
    }));
  };

  // Obtener gasto mensual agrupado
  const getGastoMensual = () => {
    const gastosPorMes: { [key: string]: number } = {};
    
    repostajes.forEach(r => {
      const fecha = new Date(r.fecha);
      const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
      gastosPorMes[mesKey] = (gastosPorMes[mesKey] || 0) + r.costo_real;
    });
    
    return Object.entries(gastosPorMes)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mes, gasto]) => {
        const [year, month] = mes.split('-');
        const fecha = new Date(parseInt(year), parseInt(month) - 1);
        return {
          mes,
          gasto,
          mesNombre: fecha.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' })
        };
      });
  };

  // Ranking de gasolineras
  const getRankingGasolineras = () => {
    const stats: { [gasolinera: string]: { count: number; totalPrecio: number; countPrecio: number; totalGasto: number } } = {};
    
    repostajes.forEach(r => {
      const nombre = r.gasolinera || 'Sin especificar';
      if (!stats[nombre]) {
        stats[nombre] = { count: 0, totalPrecio: 0, countPrecio: 0, totalGasto: 0 };
      }
      stats[nombre].count++;
      if (r.precio_litro && r.precio_litro > 0) {
        stats[nombre].totalPrecio += r.precio_litro;
        stats[nombre].countPrecio++;
      }
      stats[nombre].totalGasto += r.costo_real;
    });
    
    return Object.entries(stats).map(([nombre, data]) => ({
      nombre,
      usos: data.count,
      precioMedio: data.countPrecio > 0 ? data.totalPrecio / data.countPrecio : 0,
      gastoTotal: data.totalGasto
    }));
  };

  // Logros y alertas
  const getLogrosYAlertas = () => {
    if (repostajes.length === 0) return null;
    
    const añoActual = new Date().getFullYear();
    const repostajesAño = repostajes.filter(r => new Date(r.fecha).getFullYear() === añoActual);
    
    if (repostajesAño.length === 0) return null;
    
    // Filtrar solo repostajes con precio_litro para logros
    const repostajesConPrecio = repostajesAño.filter(r => r.precio_litro && r.precio_litro > 0);
    
    if (repostajesConPrecio.length === 0) return null;
    
    // Repostaje más barato y más caro del año
    const masBarato = repostajesConPrecio.reduce((min, r) => 
      r.precio_litro! < min.precio_litro! ? r : min
    );
    const masCaro = repostajesConPrecio.reduce((max, r) => 
      r.precio_litro! > max.precio_litro! ? r : max
    );
    
    // Calcular gasto mensual del mes actual vs media
    const hoy = new Date();
    const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    const gastosPorMes = getGastoMensual();
    const gastoMesActual = gastosPorMes.find(g => g.mes === mesActual)?.gasto || 0;
    const mediaMeses = gastosPorMes.length > 0 
      ? gastosPorMes.reduce((sum, g) => sum + g.gasto, 0) / gastosPorMes.length 
      : 0;
    
    const alertaGastoElevado = gastoMesActual > mediaMeses * 1.2; // 20% más que la media
    
    return {
      masBarato,
      masCaro,
      gastoMesActual,
      mediaMeses,
      alertaGastoElevado
    };
  };

  // ========== FILTROS ==========
  
  // Aplicar filtros (useMemo para evitar recalcular en cada render)
  const repostajesFiltrados = useMemo(() => {
    return repostajes.filter(repostaje => {
      // Filtro por vehículo
      if (filtros.id_coche && repostaje.id_coche !== filtros.id_coche) {
        return false;
      }
      
      // Filtro por fecha desde
      if (filtros.fecha_desde && repostaje.fecha < filtros.fecha_desde) {
        return false;
      }
      
      // Filtro por fecha hasta
      if (filtros.fecha_hasta && repostaje.fecha > filtros.fecha_hasta) {
        return false;
      }
      
      // Filtro por gasolinera
      if (filtros.gasolinera && !repostaje.gasolinera?.toLowerCase().includes(filtros.gasolinera.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }, [repostajes, filtros]);

  // Obtener lista única de gasolineras para el filtro (useMemo para optimizar)
  const gasolinerasUnicas = useMemo(() => {
    return Array.from(
      new Set(repostajes.map(r => r.gasolinera).filter((g): g is string => !!g))
    ).sort();
  }, [repostajes]);

  const limpiarFiltros = () => {
    setFiltros({
      id_coche: "",
      fecha_desde: "",
      fecha_hasta: "",
      gasolinera: ""
    });
    setPaginaActual(1);
  };

  const hayFiltrosActivos = useMemo(() => {
    return !!(filtros.id_coche || filtros.fecha_desde || filtros.fecha_hasta || filtros.gasolinera);
  }, [filtros]);

  // ========== PAGINACIÓN ==========
  
  // Calcular datos paginados (usando datos filtrados)
  const totalPaginas = Math.ceil(repostajesFiltrados.length / itemsPorPagina);
  const indiceInicio = (paginaActual - 1) * itemsPorPagina;
  const indiceFin = indiceInicio + itemsPorPagina;
  const repostajesPaginados = repostajesFiltrados.slice(indiceInicio, indiceFin);

  const irAPagina = (pagina: number) => {
    setPaginaActual(Math.max(1, Math.min(pagina, totalPaginas)));
  };

  // Recalcular métricas cuando cambien los filtros o repostajes
  useEffect(() => {
    calcularMetricas(repostajesFiltrados);
  }, [repostajesFiltrados, calcularMetricas]);

  // Resetear a página 1 cuando cambien los filtros
  useEffect(() => {
    setPaginaActual(1);
  }, [filtros]);

  // Resetear a página 1 cuando se recarguen los datos
  useEffect(() => {
    setPaginaActual(1);
  }, [repostajes.length]);

  // ========== COMPONENTES DE GRÁFICOS ==========

  // Componente de Gráfico de Línea
  const LineChart = ({ data }: { data: { fecha: string; precio: number; fechaCorta: string }[] }) => {
    if (data.length === 0) return null;

    const padding = 40;
    const width = 600;
    const height = 250;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const precios = data.map(d => d.precio);
    const minPrecio = Math.min(...precios);
    const maxPrecio = Math.max(...precios);
    const rangoPrecio = maxPrecio - minPrecio || 1;

    // Calcular puntos para la línea
    const points = data.map((d, i) => {
      const x = padding + (i / (data.length - 1 || 1)) * chartWidth;
      const y = padding + chartHeight - ((d.precio - minPrecio) / rangoPrecio) * chartHeight;
      return { x, y, ...d };
    });

    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    // Calcular líneas de referencia horizontales
    const numLineas = 5;
    const lineasHorizontales = Array.from({ length: numLineas }, (_, i) => {
      const valor = minPrecio + (rangoPrecio * i) / (numLineas - 1);
      const y = padding + chartHeight - ((valor - minPrecio) / rangoPrecio) * chartHeight;
      return { valor, y };
    });

  return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Líneas de referencia horizontales */}
        {lineasHorizontales.map((linea, i) => (
          <g key={i}>
            <line
              x1={padding}
              y1={linea.y}
              x2={width - padding}
              y2={linea.y}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
            <text
              x={padding - 5}
              y={linea.y}
              textAnchor="end"
              fontSize="10"
              fill="#6b7280"
              dominantBaseline="middle"
            >
              {linea.valor.toFixed(3)}€
            </text>
          </g>
        ))}

        {/* Línea del gráfico */}
        <path
          d={pathData}
          fill="none"
          stroke="url(#lineGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Área bajo la línea */}
        <path
          d={`${pathData} L ${points[points.length - 1].x} ${padding + chartHeight} L ${padding} ${padding + chartHeight} Z`}
          fill="url(#areaGradient)"
          opacity="0.2"
        />

        {/* Puntos en la línea */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="white" stroke="#f97316" strokeWidth="2" />
            {/* Etiquetas de fecha (solo cada 3 puntos si hay muchos) */}
            {(data.length <= 10 || i % Math.ceil(data.length / 10) === 0) && (
              <text
                x={p.x}
                y={height - padding + 15}
                textAnchor="middle"
                fontSize="10"
                fill="#6b7280"
              >
                {p.fechaCorta}
              </text>
            )}
          </g>
        ))}

        {/* Gradientes */}
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  // Componente de Gráfico de Barras
  const BarChart = ({ data }: { data: { mes: string; gasto: number; mesNombre: string }[] }) => {
    if (data.length === 0) return null;

    const padding = 40;
    const width = 600;
    const height = 250;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const gastos = data.map(d => d.gasto);
    const maxGasto = Math.max(...gastos);
    const barWidth = chartWidth / data.length - 10;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Líneas de referencia */}
        {[0, 0.25, 0.5, 0.75, 1].map((factor, i) => {
          const y = padding + chartHeight - chartHeight * factor;
          const valor = maxGasto * factor;
          return (
            <g key={i}>
              <line
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth="1"
              />
              <text
                x={padding - 5}
                y={y}
                textAnchor="end"
                fontSize="10"
                fill="#6b7280"
                dominantBaseline="middle"
              >
                {valor.toFixed(0)}€
              </text>
            </g>
          );
        })}

        {/* Barras */}
        {data.map((d, i) => {
          const barHeight = (d.gasto / maxGasto) * chartHeight;
          const x = padding + (chartWidth / data.length) * i + 5;
          const y = padding + chartHeight - barHeight;

          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="url(#barGradient)"
                rx="4"
                className="hover:opacity-80 transition-opacity cursor-pointer"
              />
              <text
                x={x + barWidth / 2}
                y={height - padding + 15}
                textAnchor="middle"
                fontSize="10"
                fill="#6b7280"
              >
                {d.mesNombre}
              </text>
              <text
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize="10"
                fill="#374151"
                fontWeight="600"
              >
                {d.gasto.toFixed(0)}€
              </text>
            </g>
          );
        })}

        {/* Gradiente para barras */}
        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Repostajes</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Registra y analiza el consumo de combustible</p>
            </div>
            <Link
              href="/repostajes/agregar"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl w-full sm:w-auto text-sm sm:text-base"
            >
              <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              Agregar Repostaje
            </Link>
          </div>
        </div>

        {/* Métricas Principales */}
        {repostajes.length > 0 && (
          <div className="mb-6 sm:mb-8">
            {hayFiltrosActivos && (
              <div className="mb-3 flex items-center gap-2 text-xs sm:text-sm">
                <FunnelIcon className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                <span className="text-blue-600 font-medium">
                  Métricas filtradas
                  {filtros.id_coche && coches.find(c => c.id === filtros.id_coche) && (
                    <span className="ml-1">
                      - {coches.find(c => c.id === filtros.id_coche)?.nombre}
                    </span>
                  )}
                </span>
                <span className="text-gray-500">
                  ({repostajesFiltrados.length} {repostajesFiltrados.length === 1 ? 'registro' : 'registros'})
                </span>
              </div>
            )}
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Gasto Total */}
              <div className={`bg-white rounded-lg shadow border p-3 sm:p-4 ${hayFiltrosActivos ? 'border-blue-200' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-600 uppercase">Gasto Total</p>
                    <p className="text-lg sm:text-xl font-bold text-orange-600 mt-1">
                  {formatCurrency(metricas.gastoTotal)}
                </p>
              </div>
                  <div className="bg-orange-100 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <BanknotesIcon className="h-4 w-4 sm:h-6 sm:w-6 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Consumo Medio */}
              <div className={`bg-white rounded-lg shadow border p-3 sm:p-4 ${hayFiltrosActivos ? 'border-blue-200' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-600 uppercase">Consumo Medio</p>
                    <p className="text-lg sm:text-xl font-bold text-red-600 mt-1">
                  {metricas.consumoMedio > 0 ? `${formatNumber(metricas.consumoMedio, 2)} L/100km` : 'N/A'}
                </p>
              </div>
                  <div className="bg-red-100 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <FireIcon className="h-4 w-4 sm:h-6 sm:w-6 text-red-600" />
              </div>
            </div>
          </div>

          {/* Precio Medio por Litro */}
              <div className={`bg-white rounded-lg shadow border p-3 sm:p-4 ${hayFiltrosActivos ? 'border-blue-200' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-600 uppercase">Precio Medio/Litro</p>
                    <p className="text-lg sm:text-xl font-bold text-blue-600 mt-1">
                  {metricas.precioMedio > 0 ? `${formatNumber(metricas.precioMedio, 3)} €/L` : 'N/A'}
                </p>
              </div>
                  <div className="bg-blue-100 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <ChartBarIcon className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Coste por Km */}
              <div className={`bg-white rounded-lg shadow border p-3 sm:p-4 ${hayFiltrosActivos ? 'border-blue-200' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-600 uppercase">Coste por Km</p>
                    <p className="text-lg sm:text-xl font-bold text-green-600 mt-1">
                  {metricas.costePorKm > 0 ? `${formatNumber(metricas.costePorKm, 3)} €/km` : 'N/A'}
                </p>
              </div>
                  <div className="bg-green-100 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <CurrencyEuroIcon className="h-4 w-4 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>
          </div>
        )}

        {/* Modal de Edición */}
        {editingRepostaje && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Editar Repostaje</h2>
                  <button
                    onClick={handleCancel}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Coche y Fecha */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="id_coche" className="block text-sm font-medium text-gray-700 mb-2">
                      Vehículo *
                    </label>
                    <select
                      id="id_coche"
                      value={formData.id_coche}
                      onChange={(e) => setFormData({ ...formData, id_coche: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                    >
                      <option value="">Seleccionar vehículo</option>
                      {coches.map((coche) => (
                        <option key={coche.id} value={coche.id}>
                          {coche.nombre} {coche.marca && coche.modelo ? `(${coche.marca} ${coche.modelo})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="fecha" className="block text-sm font-medium text-gray-700 mb-2">
                      Fecha *
                    </label>
                    <input
                      type="date"
                      id="fecha"
                      value={formData.fecha}
                      onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                    />
                  </div>
                </div>

                {/* Km y Gasolinera */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="km_actual" className="block text-sm font-medium text-gray-700 mb-2">
                      Kilometraje Actual *
                    </label>
                    <input
                      type="number"
                      id="km_actual"
                      value={formData.km_actual}
                      onChange={(e) => setFormData({ ...formData, km_actual: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      step="1"
                      min="0"
                      placeholder="150000"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="gasolinera" className="block text-sm font-medium text-gray-700 mb-2">
                      Gasolinera
                    </label>
                    <input
                      type="text"
                      id="gasolinera"
                      value={formData.gasolinera}
                      onChange={(e) => setFormData({ ...formData, gasolinera: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Ej: Repsol, Cepsa..."
                    />
                  </div>
                </div>

                {/* Litros y Precio */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="litros" className="block text-sm font-medium text-gray-700 mb-2">
                      Litros (opcional)
                    </label>
                    <input
                      type="number"
                      id="litros"
                      value={formData.litros}
                      onChange={(e) => setFormData({ ...formData, litros: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      step="0.01"
                      min="0"
                      placeholder="40.50"
                    />
                    <p className="text-xs text-gray-500 mt-1">Si lo dejas vacío, no se calculará consumo</p>
                  </div>

                  <div>
                    <label htmlFor="precio_litro" className="block text-sm font-medium text-gray-700 mb-2">
                      Precio por Litro (€/L)
                    </label>
                    <input
                      type="number"
                      id="precio_litro"
                      value={formData.precio_litro}
                      onChange={(e) => setFormData({ ...formData, precio_litro: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50"
                      step="0.001"
                      min="0"
                      placeholder="Se calcula automáticamente"
                      readOnly
                      title="Se calcula automáticamente: Costo Real / Litros"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.litros ? 'Se calcula automáticamente' : 'Requiere litros'}
                    </p>
                  </div>
                </div>

                {/* Costos */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="costo_sin_descuento" className="block text-sm font-medium text-gray-700 mb-2">
                      Costo sin Descuento (€) *
                    </label>
                    <input
                      type="number"
                      id="costo_sin_descuento"
                      value={formData.costo_sin_descuento}
                      onChange={(e) => setFormData({ ...formData, costo_sin_descuento: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      step="0.01"
                      min="0"
                      placeholder="65.00"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="descuento" className="block text-sm font-medium text-gray-700 mb-2">
                      Descuento (€)
                    </label>
                    <input
                      type="number"
                      id="descuento"
                      value={formData.descuento}
                      onChange={(e) => setFormData({ ...formData, descuento: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label htmlFor="costo_real" className="block text-sm font-medium text-gray-700 mb-2">
                      Costo Real (€) *
                    </label>
                    <input
                      type="number"
                      id="costo_real"
                      value={formData.costo_real}
                      onChange={(e) => setFormData({ ...formData, costo_real: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-gray-50"
                      step="0.01"
                      min="0"
                      placeholder="65.00"
                      required
                      readOnly
                      title="Se calcula automáticamente: Costo sin Descuento - Descuento"
                    />
                    <p className="text-xs text-gray-500 mt-1">Se calcula automáticamente</p>
                  </div>
                </div>

                {/* Pagos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pagado_por_mi" className="block text-sm font-medium text-gray-700 mb-2">
                      Pagado por Mí (€) *
                    </label>
                    <input
                      type="number"
                      id="pagado_por_mi"
                      value={formData.pagado_por_mi}
                      onChange={(e) => setFormData({ ...formData, pagado_por_mi: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      step="0.01"
                      min="0"
                      placeholder="65.00"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="pagado_por_otros" className="block text-sm font-medium text-gray-700 mb-2">
                      Pagado por Otros (€)
                    </label>
                    <input
                      type="number"
                      id="pagado_por_otros"
                      value={formData.pagado_por_otros}
                      onChange={(e) => setFormData({ ...formData, pagado_por_otros: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Nota */}
                <div>
                  <label htmlFor="nota" className="block text-sm font-medium text-gray-700 mb-2">
                    Nota
                  </label>
                  <textarea
                    id="nota"
                    value={formData.nota}
                    onChange={(e) => setFormData({ ...formData, nota: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    rows={3}
                    placeholder="Observaciones adicionales..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium min-w-[140px]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium min-w-[140px]"
                  >
                    Actualizar Repostaje
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Filtros */}
        {repostajes.length > 0 && (
          <div className="bg-white rounded-lg shadow border border-gray-100 p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="flex items-center gap-2 mb-4">
              <FunnelIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
              <h3 className="text-sm sm:text-base font-semibold text-gray-900">Filtros</h3>
              {hayFiltrosActivos && (
                <button
                  onClick={limpiarFiltros}
                  className="ml-auto text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Filtro por Vehículo */}
              <div>
                <label htmlFor="filtro_coche" className="block text-sm font-medium text-gray-700 mb-2">
                  Vehículo
                </label>
                <select
                  id="filtro_coche"
                  value={filtros.id_coche}
                  onChange={(e) => setFiltros({ ...filtros, id_coche: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                >
                  <option value="">Todos los vehículos</option>
                  {coches.map((coche) => (
                    <option key={coche.id} value={coche.id}>
                      {coche.nombre} {coche.marca && coche.modelo ? `(${coche.marca} ${coche.modelo})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por Fecha Desde */}
              <div>
                <label htmlFor="filtro_fecha_desde" className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha Desde
                </label>
                <input
                  type="date"
                  id="filtro_fecha_desde"
                  value={filtros.fecha_desde}
                  onChange={(e) => setFiltros({ ...filtros, fecha_desde: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                />
              </div>

              {/* Filtro por Fecha Hasta */}
              <div>
                <label htmlFor="filtro_fecha_hasta" className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha Hasta
                </label>
                <input
                  type="date"
                  id="filtro_fecha_hasta"
                  value={filtros.fecha_hasta}
                  onChange={(e) => setFiltros({ ...filtros, fecha_hasta: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                />
              </div>

              {/* Filtro por Gasolinera */}
              <div>
                <label htmlFor="filtro_gasolinera" className="block text-sm font-medium text-gray-700 mb-2">
                  Gasolinera
                </label>
                <select
                  id="filtro_gasolinera"
                  value={filtros.gasolinera}
                  onChange={(e) => setFiltros({ ...filtros, gasolinera: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                >
                  <option value="">Todas las gasolineras</option>
                  {gasolinerasUnicas.map((gasolinera) => (
                    <option key={gasolinera} value={gasolinera}>
                      {gasolinera}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Indicador de resultados */}
            {hayFiltrosActivos && (
              <div className="mt-4 text-sm text-gray-600">
                Mostrando {repostajesFiltrados.length} de {repostajes.length} repostajes
              </div>
            )}
          </div>
        )}

        {/* List */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Historial de Repostajes</h3>
            {repostajes.length > 0 && (
              <span className="text-xs sm:text-sm text-gray-500">
                {hayFiltrosActivos 
                  ? `${repostajesFiltrados.length} de ${repostajes.length} ${repostajes.length === 1 ? 'registro' : 'registros'}`
                  : `${repostajes.length} ${repostajes.length === 1 ? 'registro' : 'registros'} total${repostajes.length !== 1 ? 'es' : ''}`
                }
              </span>
            )}
          </div>
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Cargando repostajes...</p>
            </div>
          ) : repostajes.length === 0 ? (
            <div className="p-12 text-center">
              <FireIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay repostajes registrados</h3>
              <p className="text-gray-500 mb-6">
                Comienza agregando tu primer repostaje para empezar a gestionar el consumo de combustible.
              </p>
              <Link
                href="/repostajes/agregar"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center gap-2 mx-auto inline-flex"
              >
                <PlusIcon className="h-5 w-5" />
                Agregar Repostaje
              </Link>
            </div>
          ) : repostajesFiltrados.length === 0 ? (
            <div className="p-12 text-center">
              <FunnelIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron resultados</h3>
              <p className="text-gray-500 mb-6">
                No hay repostajes que coincidan con los filtros seleccionados.
              </p>
              <button
                onClick={limpiarFiltros}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 inline-flex items-center gap-2"
              >
                <XMarkIcon className="h-5 w-5" />
                Limpiar Filtros
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vehículo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Gasolinera
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Litros
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        €/Litro
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Km Actual
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Costo Real
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                      {repostajesPaginados.map((repostaje) => {
                        const precioCalculado = repostaje.litros && repostaje.litros > 0 
                          ? repostaje.costo_real / repostaje.litros 
                          : null;
                      return (
                        <tr key={repostaje.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(repostaje.fecha).toLocaleDateString('es-ES')}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            <div className="font-medium">{repostaje.coche?.nombre}</div>
                            {repostaje.coche?.marca && repostaje.coche?.modelo && (
                              <div className="text-xs text-gray-500">
                                {repostaje.coche.marca} {repostaje.coche.modelo}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {repostaje.gasolinera || "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {repostaje.litros ? `${formatNumber(repostaje.litros)} L` : "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {precioCalculado ? `${formatNumber(precioCalculado, 3)} €` : "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatNumber(repostaje.km_actual, 0)} km
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-orange-600">
                            {formatCurrency(repostaje.costo_real)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleEdit(repostaje)}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                                title="Editar"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                                <button
                                  onClick={() => handleDeleteClick(repostaje)}
                                  className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
                                  title="Eliminar"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden p-4 space-y-4">
                {repostajesPaginados.map((repostaje) => {
                  const precioCalculado = repostaje.litros && repostaje.litros > 0 
                    ? repostaje.costo_real / repostaje.litros 
                    : null;
                  return (
                    <div key={repostaje.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-base font-semibold text-gray-900 truncate">{repostaje.coche?.nombre}</h4>
                          {repostaje.coche?.marca && repostaje.coche?.modelo && (
                            <p className="text-sm text-gray-600 truncate">
                              {repostaje.coche.marca} {repostaje.coche.modelo}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 ml-2">
                          <button
                            onClick={() => handleEdit(repostaje)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100 transition-colors"
                            title="Editar"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(repostaje)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                            title="Eliminar"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">Fecha:</span>
                          <span className="ml-1 text-gray-900">{new Date(repostaje.fecha).toLocaleDateString('es-ES')}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Gasolinera:</span>
                          <span className="ml-1 text-gray-900 truncate">{repostaje.gasolinera || "-"}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Litros:</span>
                          <span className="ml-1 text-gray-900">{repostaje.litros ? `${formatNumber(repostaje.litros)} L` : "-"}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">€/Litro:</span>
                          <span className="ml-1 text-gray-900 font-semibold">{precioCalculado ? `${formatNumber(precioCalculado, 3)} €` : "-"}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Km Actual:</span>
                          <span className="ml-1 text-gray-900">{formatNumber(repostaje.km_actual, 0)} km</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Costo:</span>
                          <span className="ml-1 text-orange-600 font-semibold">{formatCurrency(repostaje.costo_real)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Paginación */}
              {totalPaginas > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => irAPagina(paginaActual - 1)}
                      disabled={paginaActual === 1}
                      className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        paginaActual === 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Anterior
                    </button>
                    <button
                      onClick={() => irAPagina(paginaActual + 1)}
                      disabled={paginaActual === totalPaginas}
                      className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                        paginaActual === totalPaginas
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Siguiente
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Mostrando <span className="font-medium">{indiceInicio + 1}</span> a{' '}
                        <span className="font-medium">{Math.min(indiceFin, repostajesFiltrados.length)}</span> de{' '}
                        <span className="font-medium">{repostajesFiltrados.length}</span> resultados
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Paginación">
                        <button
                          onClick={() => irAPagina(paginaActual - 1)}
                          disabled={paginaActual === 1}
                          className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 text-sm font-medium ${
                            paginaActual === 1
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          <span className="sr-only">Anterior</span>
                          <ArrowLeftIcon className="h-5 w-5" />
                        </button>
                        
                        {/* Números de página */}
                        {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numero) => {
                          // Mostrar solo algunas páginas alrededor de la actual
                          if (
                            numero === 1 ||
                            numero === totalPaginas ||
                            (numero >= paginaActual - 1 && numero <= paginaActual + 1)
                          ) {
                            return (
                              <button
                                key={numero}
                                onClick={() => irAPagina(numero)}
                                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                  paginaActual === numero
                                    ? 'z-10 bg-orange-50 border-orange-500 text-orange-600'
                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                }`}
                              >
                                {numero}
                              </button>
                            );
                          } else if (
                            numero === paginaActual - 2 ||
                            numero === paginaActual + 2
                          ) {
                            return (
                              <span
                                key={numero}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700"
                              >
                                ...
                              </span>
                            );
                          }
                          return null;
                        })}

                        <button
                          onClick={() => irAPagina(paginaActual + 1)}
                          disabled={paginaActual === totalPaginas}
                          className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 text-sm font-medium ${
                            paginaActual === totalPaginas
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          <span className="sr-only">Siguiente</span>
                          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </nav>
                    </div>
                  </div>
            </div>
              )}
            </>
          )}
        </div>

        {/* Sección de Análisis */}
        {repostajes.length > 0 && (
          <div className="mt-8 space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Análisis de Consumo</h2>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gráfico de Evolución de Precio */}
              {getPrecioEvolucion().length > 0 && (
                <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
                  <h3 className="text-base font-semibold text-gray-900 mb-4">Evolución del Precio por Litro</h3>
                  <div className="w-full h-64">
                    <LineChart data={getPrecioEvolucion()} />
            </div>
            </div>
              )}

              {/* Gráfico de Gasto Mensual */}
              {getGastoMensual().length > 0 && (
                <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
                  <h3 className="text-base font-semibold text-gray-900 mb-4">Gasto Mensual en Combustible</h3>
                  <div className="w-full h-64">
                    <BarChart data={getGastoMensual()} />
            </div>
            </div>
              )}
          </div>

            {/* Ranking de Gasolineras */}
            {getRankingGasolineras().length > 0 && (
              <div className="bg-white rounded-lg shadow border border-gray-100 p-6">
                <h3 className="text-base font-semibold text-gray-900 mb-4">Ranking de Gasolineras</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Más utilizadas */}
                  <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-blue-600 mb-3">🏆 Más Utilizadas</div>
                    <div className="space-y-2">
                      {getRankingGasolineras()
                        .sort((a, b) => b.usos - a.usos)
                        .slice(0, 3)
                        .map((g, idx) => (
                          <div key={g.nombre} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-blue-700">#{idx + 1}</span>
                              <span className="text-sm text-gray-900 font-medium">{g.nombre}</span>
        </div>
                            <span className="text-sm text-blue-700 font-semibold">{g.usos} veces</span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Más económicas */}
                  <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-green-600 mb-3">💰 Más Económicas (€/L)</div>
                    <div className="space-y-2">
                      {getRankingGasolineras()
                        .filter(g => g.nombre !== 'Sin especificar' && g.precioMedio > 0)
                        .sort((a, b) => a.precioMedio - b.precioMedio)
                        .slice(0, 3)
                        .map((g, idx) => (
                          <div key={g.nombre} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-green-700">#{idx + 1}</span>
                              <span className="text-sm text-gray-900 font-medium">{g.nombre}</span>
                            </div>
                            <span className="text-sm text-green-700 font-semibold">
                              {formatNumber(g.precioMedio, 3)} €
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Mayor gasto total */}
                  <div className="border border-orange-200 bg-orange-50 rounded-lg p-4">
                    <div className="text-sm font-medium text-orange-600 mb-3">📊 Mayor Gasto Total</div>
                    <div className="space-y-2">
                      {getRankingGasolineras()
                        .sort((a, b) => b.gastoTotal - a.gastoTotal)
                        .slice(0, 3)
                        .map((g, idx) => (
                          <div key={g.nombre} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-orange-700">#{idx + 1}</span>
                              <span className="text-sm text-gray-900 font-medium">{g.nombre}</span>
                            </div>
                            <span className="text-sm text-orange-700 font-semibold">
                              {formatCurrency(g.gastoTotal)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Logros y Alertas */}
            {getLogrosYAlertas() && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Logros del Año */}
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 border border-yellow-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-yellow-900 mb-4 flex items-center gap-2">
                    <span className="text-2xl">🏅</span>
                    Logros del Año
                  </h3>
                  <div className="space-y-4">
                    {/* Repostaje más barato */}
                    <div className="bg-white/70 rounded-lg p-4 border border-green-200">
                      <div className="text-sm font-medium text-green-700 mb-1">💚 Repostaje Más Barato</div>
                      <div className="text-2xl font-bold text-green-600">
                        {formatNumber(getLogrosYAlertas()!.masBarato.precio_litro, 3)} €/L
                      </div>
                      <div className="text-xs text-gray-600 mt-2">
                        {getLogrosYAlertas()!.masBarato.gasolinera || 'Sin especificar'} •{' '}
                        {new Date(getLogrosYAlertas()!.masBarato.fecha).toLocaleDateString('es-ES')}
                      </div>
                    </div>

                    {/* Repostaje más caro */}
                    <div className="bg-white/70 rounded-lg p-4 border border-red-200">
                      <div className="text-sm font-medium text-red-700 mb-1">💔 Repostaje Más Caro</div>
                      <div className="text-2xl font-bold text-red-600">
                        {formatNumber(getLogrosYAlertas()!.masCaro.precio_litro, 3)} €/L
                      </div>
                      <div className="text-xs text-gray-600 mt-2">
                        {getLogrosYAlertas()!.masCaro.gasolinera || 'Sin especificar'} •{' '}
                        {new Date(getLogrosYAlertas()!.masCaro.fecha).toLocaleDateString('es-ES')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alertas */}
                <div className={`rounded-lg p-6 border ${
                  getLogrosYAlertas()!.alertaGastoElevado 
                    ? 'bg-gradient-to-br from-red-50 to-orange-50 border-red-200' 
                    : 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200'
                }`}>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="text-2xl">
                      {getLogrosYAlertas()!.alertaGastoElevado ? '⚠️' : '✅'}
                    </span>
                    Análisis de Gasto Mensual
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="bg-white/70 rounded-lg p-4">
                      <div className="text-sm font-medium text-gray-700 mb-1">Gasto del Mes Actual</div>
                      <div className="text-2xl font-bold text-gray-900">
                        {formatCurrency(getLogrosYAlertas()!.gastoMesActual)}
                      </div>
                    </div>

                    <div className="bg-white/70 rounded-lg p-4">
                      <div className="text-sm font-medium text-gray-700 mb-1">Media de Meses Anteriores</div>
                      <div className="text-2xl font-bold text-gray-900">
                        {formatCurrency(getLogrosYAlertas()!.mediaMeses)}
                      </div>
                    </div>

                    {getLogrosYAlertas()!.alertaGastoElevado && (
                      <div className="bg-red-100 border border-red-300 rounded-lg p-4">
                        <div className="text-sm font-semibold text-red-800">
                          ⚠️ El gasto de este mes está un{' '}
                          {formatNumber((getLogrosYAlertas()!.gastoMesActual / getLogrosYAlertas()!.mediaMeses - 1) * 100, 0)}%
                          {' '}por encima de tu media habitual
                        </div>
                      </div>
                    )}
                    
                    {!getLogrosYAlertas()!.alertaGastoElevado && getLogrosYAlertas()!.gastoMesActual > 0 && (
                      <div className="bg-green-100 border border-green-300 rounded-lg p-4">
                        <div className="text-sm font-semibold text-green-800">
                          ✅ Tu gasto mensual se mantiene dentro de tus patrones habituales
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Nota sobre el mapa */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-6">
              <h3 className="text-base font-semibold text-purple-900 mb-3 flex items-center gap-2">
                <span className="text-xl">🗺️</span>
                Mapa de Repostajes
              </h3>
              <p className="text-sm text-purple-800">
                Para visualizar tus repostajes en un mapa interactivo, añade los campos <code className="bg-purple-100 px-2 py-1 rounded text-xs">latitud</code> y{' '}
                <code className="bg-purple-100 px-2 py-1 rounded text-xs">longitud</code> a la tabla de repostajes.
              </p>
            </div>
          </div>
        )}

        {/* Diálogo de Confirmación */}
        <ConfirmDialog
          isOpen={deleteConfirm.show}
          title="Eliminar Repostaje"
          message={`¿Estás seguro de que quieres eliminar este repostaje? ${deleteConfirm.info}\n\nEsta acción no se puede deshacer.`}
          confirmText="Sí, eliminar"
          cancelText="Cancelar"
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          type="danger"
        />
      </div>
    </div>
  );
}

