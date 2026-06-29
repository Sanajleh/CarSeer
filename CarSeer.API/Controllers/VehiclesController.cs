using CarSeer.API.Services;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;

namespace CarSeer.API.Controllers;

[ApiController]
[EnableCors("CarSeer")]
[Route("api/vehicles")]
public class VehiclesController : ControllerBase
{
    private readonly NhtsaClient _nhtsa;

    public VehiclesController(NhtsaClient nhtsa) => _nhtsa = nhtsa;

    [HttpGet("makes")]
    public Task<List<MakeDto>> Makes() => _nhtsa.GetMakes();

    [HttpGet("makes/{makeId:int}/types")]
    public Task<List<VehicleTypeDto>> Types(int makeId) => _nhtsa.GetTypes(makeId);

    [HttpGet("makes/{makeId:int}/models/{year:int}")]
    public Task<List<ModelDto>> Models(int makeId, int year) => _nhtsa.GetModels(makeId, year);
}
