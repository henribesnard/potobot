import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';
import { InventoryService } from './inventory.service';
import { EquipItemDto } from './dto/equip-item.dto';

@ApiTags('inventory')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: "Recuperer l'inventaire et les items equipes" })
  @ApiResponse({ status: 200, description: 'Inventaire recupere' })
  getInventory(@CurrentUser() user: JwtPayload) {
    return this.inventoryService.getInventory(user.sub);
  }

  @Post('equip')
  @ApiOperation({ summary: 'Equiper un item de personnalisation' })
  @ApiResponse({ status: 201, description: 'Item equipe' })
  equipItem(@CurrentUser() user: JwtPayload, @Body() dto: EquipItemDto) {
    return this.inventoryService.equipItem(user.sub, dto.itemId);
  }
}
