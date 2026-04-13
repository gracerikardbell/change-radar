function applySimulation(initiatives, overrides) {
  return initiatives.map((initiative) => {
    if (initiative.id !== overrides.initiativeId) {
      return initiative;
    }

    return {
      ...initiative,
      simStartDate: overrides.simStartDate,
      simEndDate: overrides.simEndDate
    };
  });
}

export { applySimulation };
