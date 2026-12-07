// Rekenkern van de membraan- en ionencalculator.
import { deltaG, nernst } from './fysica'

export type IonInvoer = { z: number; ci: number; co: number; vm: number }

export function analyseer({ z, ci, co, vm }: IonInvoer) {
  const E = nernst(co, ci, z)
  const drijvend = vm - E
  // positieve drijvende kracht = uitwaartse stroom; bij een anion beweegt het ion tegengesteld
  const stroom = Math.abs(drijvend) < 0.5 ? 'geen' : drijvend > 0 ? 'uitwaarts' : 'inwaarts'
  const flux = stroom === 'geen' ? 'geen' : (stroom === 'uitwaarts') === z > 0 ? 'naar buiten' : 'naar binnen'
  const dGin = deltaG(ci, co, z, vm)
  return { E, drijvend, stroom, flux, dGin }
}

/** Wat doet het openen van een kanaal voor dit ion bij een neuron met rustpotentiaal vm en drempel? */
export function synapsEffect(E: number, vm: number): 'depolarisatie (EPSP)' | 'hyperpolarisatie (IPSP)' | 'geen verandering van Vm (shunting)' {
  if (Math.abs(E - vm) < 0.5) return 'geen verandering van Vm (shunting)'
  return E > vm ? 'depolarisatie (EPSP)' : 'hyperpolarisatie (IPSP)'
}

/**
 * Evenwichtsverhouding [glucose]i/[glucose]o voor een Na⁺-gekoppelde cotransporter met n Na⁺.
 * naVerhouding = [Na]o/[Na]i; elke factor 10 telt per Na⁺, en elke −60 mV per verplaatste lading.
 */
export const sgltVerhouding = (n: number, naVerhouding: number, vm: number) => naVerhouding ** n * 10 ** ((-vm * n) / 60)
